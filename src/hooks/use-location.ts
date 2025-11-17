/**
 * Custom hook for location management
 */

import { useState, useEffect, useCallback } from 'react';
import { Location, WeatherWidgetConfig } from '../types/weather.types';
import { LocationService } from '../services/location-service';

const LOCATION_STORAGE_KEY = 'weather-widget-location';

// Helper functions for localStorage (exported for external use)
export const saveLocationToStorage = (location: Location) => {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch (error) {
    console.error('Failed to save location to localStorage:', error);
  }
};

export const getLocationFromStorage = (): Location | null => {
  try {
    const stored = localStorage.getItem(LOCATION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to get location from localStorage:', error);
    return null;
  }
};

export const clearLocationFromStorage = () => {
  try {
    localStorage.removeItem(LOCATION_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear location from localStorage:', error);
  }
};

export const useLocation = (config: WeatherWidgetConfig) => {
  // Try to get location from localStorage first, then config, then null
  const [location, setLocationState] = useState<Location | null>(() => {
    const stored = getLocationFromStorage();
    return stored || config.defaultLocation || null;
  });
  const [locationService] = useState(() => new LocationService(config.googleMapsApiKey));
  const [error, setError] = useState<string | null>(null);

  // Wrapper to save location when it changes
  const setLocation = useCallback((newLocation: Location | null) => {
    setLocationState(newLocation);
    if (newLocation) {
      saveLocationToStorage(newLocation);
    }
  }, []);

  useEffect(() => {
    // Initialize location service
    locationService.initialize().catch(err => {
      console.error('Failed to initialize location service:', err);
    });
  }, [locationService]);

  const getCurrentLocation = useCallback(async () => {
    setError(null);
    try {
      const currentLoc = await locationService.getCurrentLocation();
      setLocation(currentLoc); // This will also save to localStorage
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get current location');
    }
  }, [locationService, setLocation]);

  const searchLocation = useCallback(async (query: string) => {
    setError(null);
    try {
      const results = await locationService.searchLocations(query);
      if (results.length > 0) {
        setLocation(results[0].location); // This will also save to localStorage
        return results;
      }
      return [];
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search location');
      return [];
    }
  }, [locationService, setLocation]);

  return {
    location,
    setLocation,
    getCurrentLocation,
    searchLocation,
    locationService,
    error
  };
};

