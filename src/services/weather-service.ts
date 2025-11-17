/**
 * Google Weather API Service
 * Uses Google Maps Platform Weather API
 * Documentation: https://developers.google.com/maps/documentation/weather
 * Includes NOAA weather alerts (point-based query with centroid coordinates)
 */

import { WeatherData, Location, CurrentWeather, HourlyForecast, DailyForecast } from '../types/weather.types';
import { NOAAAlertService } from './noaa-alert-service';

const GOOGLE_WEATHER_BASE_URL = 'https://weather.googleapis.com/v1';

export class WeatherService {
  private apiKey: string;
  private units: 'metric' | 'imperial';
  private alertService: NOAAAlertService;

  constructor(apiKey: string, units: 'metric' | 'imperial' = 'imperial') {
    this.apiKey = apiKey;
    this.units = units;
    this.alertService = new NOAAAlertService('WeatherWidget', 'weather@widget.app');
  }

  /**
   * Fetch complete weather data for a location
   */
  async getWeatherData(location: Location): Promise<WeatherData> {
    console.log('[WeatherService] Fetching weather data for location:', location);

    try {
      // Only fetch alerts for US locations (NOAA only covers United States)
      const isUSLocation = location.country === 'US' || location.country === 'USA';
      console.log('[WeatherService] Location country:', location.country, '- Fetching alerts:', isUSLocation);

      const [currentData, hourlyData, dailyData, alerts] = await Promise.all([
        this.getCurrentWeather(location),
        this.getHourlyForecast(location),
        this.getDailyForecast(location),
        isUSLocation ? this.alertService.getAlertsForLocation(location) : Promise.resolve([])
      ]);

      console.log('[WeatherService] Alerts received from NOAA:', alerts);
      console.log('[WeatherService] Alerts count:', alerts.length);

      return {
        location,
        current: currentData,
        hourly: hourlyData,
        daily: dailyData,
        alerts: alerts.length > 0 ? alerts : undefined
      };
    } catch (error) {
      console.error('[WeatherService] Error fetching weather data:', error);
      throw new Error('Failed to fetch weather data from Google Weather API');
    }
  }

  /**
   * Fetch current weather conditions
   * Endpoint: https://developers.google.com/maps/documentation/weather/current-conditions
   */
  private async getCurrentWeather(location: Location): Promise<CurrentWeather> {
    const unitsSystem = this.units === 'metric' ? 'METRIC' : 'IMPERIAL';
    const url = `${GOOGLE_WEATHER_BASE_URL}/currentConditions:lookup?` +
      `location.latitude=${location.lat}&` +
      `location.longitude=${location.lng}&` +
      `unitsSystem=${unitsSystem}&` +
      `key=${this.apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Weather API error: ${response.status}`);
    }

    const data = await response.json();

    // Map Google's response to our CurrentWeather interface
    const current: CurrentWeather = {
      temp: data.temperature?.degrees || 0,
      feelsLike: data.feelsLikeTemperature?.degrees || 0,
      humidity: data.relativeHumidity || 0,
      pressure: data.airPressure?.meanSeaLevelMillibars || 0,
      windSpeed: data.wind?.speed?.value || 0,
      windDirection: data.wind?.direction?.degrees || 0,
      cloudiness: data.cloudCover || 0,
      visibility: this.convertVisibility(data.visibility?.distance || 0, data.visibility?.unit || 'KILOMETERS'),
      uvIndex: data.uvIndex || 0,
      condition: {
        id: this.getConditionId(data.weatherCondition?.type),
        main: data.weatherCondition?.type || 'Unknown',
        description: data.weatherCondition?.description?.text || 'No description',
        icon: data.weatherCondition?.iconBaseUri || ''  // Use Google's provided icon URL
      },
      timestamp: Date.parse(data.currentTime) / 1000
    };

    return current;
  }

  /**
   * Fetch hourly forecast
   * Endpoint: https://developers.google.com/maps/documentation/weather/hourly-forecast
   */
  private async getHourlyForecast(location: Location): Promise<HourlyForecast[]> {
    const unitsSystem = this.units === 'metric' ? 'METRIC' : 'IMPERIAL';
    const url = `${GOOGLE_WEATHER_BASE_URL}/forecast/hours:lookup?` +
      `location.latitude=${location.lat}&` +
      `location.longitude=${location.lng}&` +
      `unitsSystem=${unitsSystem}&` +
      `hours=48&` + // Get 48 hours of forecast
      `key=${this.apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Weather API error: ${response.status}`);
    }

    const data = await response.json();

    // Map Google's hourly forecast to our HourlyForecast interface
    const hourly: HourlyForecast[] = (data.forecastHours || []).map((hour: any) => ({
      timestamp: Date.parse(hour.interval?.startTime) / 1000,
      temp: hour.temperature?.degrees || 0,
      feelsLike: hour.feelsLikeTemperature?.degrees || 0,
      humidity: hour.relativeHumidity || 0,
      precipitationProbability: hour.precipitation?.probability?.percent || 0,
      condition: {
        id: this.getConditionId(hour.weatherCondition?.type),
        main: hour.weatherCondition?.type || 'Unknown',
        description: hour.weatherCondition?.description?.text || 'No description',
        icon: hour.weatherCondition?.iconBaseUri || ''  // Use Google's provided icon URL
      },
      windSpeed: hour.wind?.speed?.value || 0
    }));

    return hourly;
  }

  /**
   * Fetch daily forecast
   * Endpoint: https://developers.google.com/maps/documentation/weather/daily-forecast
   */
  private async getDailyForecast(location: Location): Promise<DailyForecast[]> {
    const unitsSystem = this.units === 'metric' ? 'METRIC' : 'IMPERIAL';
    const url = `${GOOGLE_WEATHER_BASE_URL}/forecast/days:lookup?` +
      `location.latitude=${location.lat}&` +
      `location.longitude=${location.lng}&` +
      `unitsSystem=${unitsSystem}&` +
      `days=10&` + // Get 10 days of forecast
      `key=${this.apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Weather API error: ${response.status}`);
    }

    const data = await response.json();

    // Map Google's daily forecast to our DailyForecast interface
    const daily: DailyForecast[] = (data.forecastDays || []).map((day: any) => {
      // Parse date from displayDate object: { year: 2025, month: 11, day: 12 }
      const dateObj = day.displayDate;
      const dateTimestamp = new Date(dateObj.year, dateObj.month - 1, dateObj.day).getTime() / 1000;

      // Use daytime forecast for primary condition (more representative of the day)
      const daytimeForecast = day.daytimeForecast || {};
      const nighttimeForecast = day.nighttimeForecast || {};
      
      // Average humidity from daytime and nighttime
      const avgHumidity = Math.round(
        ((daytimeForecast.relativeHumidity || 0) + (nighttimeForecast.relativeHumidity || 0)) / 2
      );
      
      // Max precipitation probability from either daytime or nighttime
      const maxPrecipProb = Math.max(
        daytimeForecast.precipitation?.probability?.percent || 0,
        nighttimeForecast.precipitation?.probability?.percent || 0
      );
      
      // Average wind speed
      const avgWindSpeed = Math.round(
        ((daytimeForecast.wind?.speed?.value || 0) + (nighttimeForecast.wind?.speed?.value || 0)) / 2
      );

      return {
        date: dateTimestamp,
        tempMax: day.maxTemperature?.degrees || 0,
        tempMin: day.minTemperature?.degrees || 0,
        humidity: avgHumidity,
        precipitationProbability: maxPrecipProb,
        condition: {
          id: this.getConditionId(daytimeForecast.weatherCondition?.type),
          main: daytimeForecast.weatherCondition?.type || 'Unknown',
          description: daytimeForecast.weatherCondition?.description?.text || 'No description',
          icon: daytimeForecast.weatherCondition?.iconBaseUri || ''
        },
        windSpeed: avgWindSpeed,
        uvIndex: daytimeForecast.uvIndex || 0,
        sunrise: day.sunEvents?.sunriseTime ? new Date(day.sunEvents.sunriseTime).getTime() / 1000 : undefined,
        sunset: day.sunEvents?.sunsetTime ? new Date(day.sunEvents.sunsetTime).getTime() / 1000 : undefined
      };
    });

    return daily;
  }

  /**
   * Get weather icon URL from Google's weather icons
   * Google provides the iconBaseUri directly, just append .png if needed
   */
  getWeatherIconUrl(iconBaseUri: string): string {
    // Google format: https://maps.gstatic.com/weather/v1/sunny
    // Final URL: https://maps.gstatic.com/weather/v1/sunny.png
    
    // If iconBaseUri already has .png extension, use as-is
    if (iconBaseUri.includes('.png')) {
      return iconBaseUri;
    }
    
    // Otherwise append .png (no size variants available)
    return `${iconBaseUri}.png`;
  }

  /**
   * Map condition type to numeric ID for compatibility
   */
  private getConditionId(conditionType: string): number {
    const idMap: { [key: string]: number } = {
      'CLEAR': 800,
      'PARTLY_CLOUDY': 801,
      'CLOUDY': 804,
      'FOG': 701,
      'RAIN': 500,
      'DRIZZLE': 300,
      'SNOW': 600,
      'SLEET': 611,
      'THUNDERSTORM': 200,
      'HAIL': 906,
      'TORNADO': 781,
      'HURRICANE': 902,
      'TROPICAL_STORM': 901,
      'DUST': 761,
      'SMOKE': 711,
      'HAZE': 721,
      'WINDY': 771
    };

    return idMap[conditionType] || 800;
  }

  /**
   * Convert visibility to meters
   */
  private convertVisibility(distance: number, unit: string): number {
    if (unit === 'MILES') {
      return distance * 1609.34; // miles to meters
    } else if (unit === 'KILOMETERS') {
      return distance * 1000; // km to meters
    }
    return distance;
  }
}
