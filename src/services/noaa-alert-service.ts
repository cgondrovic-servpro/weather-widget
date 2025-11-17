/**
 * NOAA Weather Alert Service - Point-Based Query
 * Fetches weather alerts using the direct point query endpoint
 * API: https://api.weather.gov/alerts/active?point=lat,lng
 */

import { WeatherAlert, Location } from '../types/weather.types';

const NOAA_BASE_URL = 'https://api.weather.gov';

interface NOAAAlertFeature {
  properties: {
    event: string;
    onset: string | null;
    ends: string | null;
    expires: string | null;
    description: string;
    severity: string;
    certainty: string;
    urgency: string;
    headline: string | null;
    instruction: string | null;
    PolyCentroidLat?: number;
    PolyCentroidLong?: number;
  };
  geometry: {
    type: string;
    coordinates: any;
  } | null;
}

export class NOAAAlertService {
  private userAgent: string;

  constructor(appName: string = 'WeatherWidget', contactEmail: string = 'user@example.com') {
    this.userAgent = `(${appName}, ${contactEmail})`;
  }

  /**
   * Fetch weather alerts for a specific location using point-based query
   * This is the most direct and accurate method
   */
  async getAlertsForLocation(location: Location): Promise<WeatherAlert[]> {
    console.log('[NOAA] Fetching alerts for location:', location);

    try {
      // Direct point-based query - most accurate and fastest
      const alertsUrl = `${NOAA_BASE_URL}/alerts/active?point=${location.lat},${location.lng}`;
      console.log('[NOAA] Fetching alerts from:', alertsUrl);

      const alertsResponse = await fetch(alertsUrl, {
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'application/geo+json'
        }
      });

      console.log('[NOAA] Response status:', alertsResponse.status);

      if (!alertsResponse.ok) {
        console.error(`[NOAA] API error: ${alertsResponse.status}`);
        const errorText = await alertsResponse.text();
        console.error('[NOAA] Error details:', errorText);
        return [];
      }

      const alertsData = await alertsResponse.json();
      console.log('[NOAA] Raw response:', alertsData);
      console.log('[NOAA] Features count:', alertsData.features?.length || 0);

      const parsedAlerts = this.parseAlerts(alertsData.features || []);
      console.log('[NOAA] Parsed alerts:', parsedAlerts);
      console.log('[NOAA] Final alert count:', parsedAlerts.length);

      return parsedAlerts;

    } catch (error) {
      console.error('[NOAA] Error fetching alerts:', error);
      return [];
    }
  }

  /**
   * Parse NOAA alert features into WeatherAlert format
   */
  private parseAlerts(features: NOAAAlertFeature[]): WeatherAlert[] {
    console.log('[NOAA] Parsing', features.length, 'alert features');

    const alerts = features
      .filter(feature => {
        if (!feature.properties) {
          console.warn('[NOAA] Alert missing properties:', feature);
          return false;
        }
        return true;
      })
      .map((feature, index) => {
        const props = feature.properties;

        console.log(`[NOAA] Processing alert ${index + 1}:`, {
          event: props.event,
          severity: props.severity,
          onset: props.onset,
          ends: props.ends,
          hasCentroid: !!(props.PolyCentroidLat && props.PolyCentroidLong)
        });

        // Parse timestamps
        const startTime = props.onset
          ? new Date(props.onset).getTime() / 1000
          : Date.now() / 1000;

        const endTime = props.ends
          ? new Date(props.ends).getTime() / 1000
          : props.expires
            ? new Date(props.expires).getTime() / 1000
            : startTime + 86400; // Default to 24 hours if no end time

        // Map NOAA severity to our severity levels
        const severity = this.mapSeverity(props.severity);

        // Use headline if available, otherwise use description
        const description = props.headline || props.description || 'No description available';

        // Extract centroid coordinates if available
        const centroid = (props.PolyCentroidLat && props.PolyCentroidLong)
          ? {
              lat: props.PolyCentroidLat,
              lng: props.PolyCentroidLong
            }
          : undefined;

        if (centroid) {
          console.log(`[NOAA] Alert has centroid: ${centroid.lat}, ${centroid.lng}`);
        }

        return {
          event: props.event || 'Weather Alert',
          start: startTime,
          end: endTime,
          description: description,
          severity,
          centroid
        };
      })
      .filter(alert => {
        const isActive = alert.end > Date.now() / 1000;
        if (!isActive) {
          console.log('[NOAA] Filtering out expired alert:', alert.event);
        }
        return isActive;
      });

    console.log('[NOAA] Returning', alerts.length, 'active alerts');
    return alerts;
  }

  /**
   * Map NOAA severity levels to our severity types
   * NOAA uses: Extreme, Severe, Moderate, Minor, Unknown
   */
  private mapSeverity(noaaSeverity: string): 'extreme' | 'severe' | 'moderate' | 'minor' {
    const severity = noaaSeverity?.toLowerCase() || 'unknown';

    console.log('[NOAA] Mapping severity:', noaaSeverity, '->', severity);

    if (severity === 'extreme') return 'extreme';
    if (severity === 'severe') return 'severe';
    if (severity === 'moderate') return 'moderate';

    return 'minor'; // Default to minor for Unknown or other values
  }
}
