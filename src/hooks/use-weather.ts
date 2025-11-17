/**
 * Custom hook for weather data management
 */

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, Location, WeatherWidgetConfig } from '../types/weather.types';
import { WeatherService } from '../services/weather-service';

export const useWeather = (
  location: Location | null,
  config: WeatherWidgetConfig
) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const weatherService = new WeatherService(
    config.googleMapsApiKey,
    config.units || 'imperial'
  );

  const fetchWeather = useCallback(async () => {
    if (!location) return;

    setLoading(true);
    setError(null);

    try {
      const data = await weatherService.getWeatherData(location);
      setWeatherData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  }, [location, config.googleMapsApiKey, config.units]);

  useEffect(() => {
    fetchWeather();

    // Set up auto-refresh if configured
    if (config.refreshInterval && config.refreshInterval > 0) {
      const interval = setInterval(fetchWeather, config.refreshInterval * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [fetchWeather, config.refreshInterval]);

  return {
    weatherData,
    loading,
    error,
    refresh: fetchWeather
  };
};

