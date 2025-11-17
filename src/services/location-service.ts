/**
 * Location Service using Google Maps Platform (New Places API)
 */

import { Location, GeocodeResult } from '../types/weather.types';

interface PlaceAutocompleteResult {
  placePrediction: {
    place: string;
    placeId: string;
    text: {
      text: string;
    };
    structuredFormat: {
      mainText: {
        text: string;
      };
      secondaryText: {
        text: string;
      };
    };
  };
}

export class LocationService {
  private apiKey: string;
  private geocoder?: google.maps.Geocoder;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Initialize Google Maps services (Geocoder only, using new Places API for autocomplete)
   */
  async initialize(): Promise<void> {
    if (typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
      if (!this.geocoder) {
        this.geocoder = new google.maps.Geocoder();
      }
      return;
    }

    // Load Google Maps script if not already loaded
    return new Promise((resolve, reject) => {
      const existingScript = document.getElementById('google-maps-script');
      
      if (existingScript) {
        // Script exists, wait for it to load
        const checkLoaded = () => {
          if (typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
            if (!this.geocoder) {
              this.geocoder = new google.maps.Geocoder();
            }
            resolve();
          } else {
            setTimeout(checkLoaded, 100);
          }
        };
        checkLoaded();
        return;
      }

      // Create and load the script
      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&loading=async`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        // Wait a moment for Google Maps to fully initialize
        setTimeout(() => {
          if (typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
            this.geocoder = new google.maps.Geocoder();
            resolve();
          } else {
            reject(new Error('Google Maps loaded but Geocoder unavailable'));
          }
        }, 100);
      };
      
      script.onerror = () => reject(new Error('Failed to load Google Maps'));
      
      document.head.appendChild(script);
    });
  }

  /**
   * Get current location using browser geolocation
   */
  async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location: Location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          // Reverse geocode to get location name
          try {
            const geocoded = await this.reverseGeocode(location);
            resolve(geocoded.location);
          } catch {
            resolve(location);
          }
        },
        (error) => reject(new Error(`Geolocation error: ${error.message}`))
      );
    });
  }

  /**
   * Search for locations by name
   */
  async searchLocations(query: string): Promise<GeocodeResult[]> {
    if (!this.geocoder) {
      await this.initialize();
    }

    return new Promise((resolve, reject) => {
      this.geocoder!.geocode({ address: query }, (results, status) => {
        if (status === 'OK' && results) {
          const geocodeResults: GeocodeResult[] = results.map(result => ({
            location: this.extractLocation(result),
            formattedAddress: result.formatted_address
          }));
          resolve(geocodeResults);
        } else {
          reject(new Error(`Geocoding failed: ${status}`));
        }
      });
    });
  }

  /**
   * Reverse geocode coordinates to location name
   */
  async reverseGeocode(location: Location): Promise<GeocodeResult> {
    if (!this.geocoder) {
      await this.initialize();
    }

    return new Promise((resolve, reject) => {
      const latlng = { lat: location.lat, lng: location.lng };
      
      this.geocoder!.geocode({ location: latlng }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          resolve({
            location: this.extractLocation(results[0]),
            formattedAddress: results[0].formatted_address
          });
        } else {
          reject(new Error(`Reverse geocoding failed: ${status}`));
        }
      });
    });
  }

  /**
   * Get autocomplete predictions using new Places API (New)
   */
  async getAutocompletePredictions(input: string): Promise<google.maps.places.AutocompletePrediction[]> {
    try {
      const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': this.apiKey
        },
        body: JSON.stringify({
          input,
          includedPrimaryTypes: ['locality', 'postal_code', 'administrative_area_level_1', 'country'],
          languageCode: 'en'
        })
      });

      if (!response.ok) {
        throw new Error(`Places API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Convert new Places API format to legacy format for compatibility
      const predictions: google.maps.places.AutocompletePrediction[] = (data.suggestions || []).map((suggestion: PlaceAutocompleteResult) => {
        const pred = suggestion.placePrediction;
        return {
          description: pred.text.text,
          place_id: pred.placeId,
          structured_formatting: {
            main_text: pred.structuredFormat.mainText.text,
            main_text_matched_substrings: [],
            secondary_text: pred.structuredFormat.secondaryText?.text || ''
          },
          terms: [],
          types: [],
          matched_substrings: []
        } as google.maps.places.AutocompletePrediction;
      });

      return predictions;
    } catch (error) {
      console.error('Autocomplete error:', error);
      return [];
    }
  }

  /**
   * Extract location data from geocode result
   */
  private extractLocation(result: google.maps.GeocoderResult): Location {
    const location: Location = {
      lat: result.geometry.location.lat(),
      lng: result.geometry.location.lng()
    };

    // Extract city, state, country from address components
    result.address_components.forEach(component => {
      if (component.types.includes('locality')) {
        location.city = component.long_name;
      }
      if (component.types.includes('administrative_area_level_1')) {
        location.state = component.short_name;
      }
      if (component.types.includes('country')) {
        location.country = component.short_name;
      }
    });

    location.name = location.city && location.state 
      ? `${location.city}, ${location.state}`
      : result.formatted_address;

    return location;
  }
}

