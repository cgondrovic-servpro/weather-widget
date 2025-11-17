/**
 * Main Weather Widget Component
 * AI-Enhanced Weather Widget with Google Maps Integration
 */

import React, { useState } from 'react';
import { WeatherWidgetConfig } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';
import { useLocation } from '../../hooks/use-location';
import { useWeather } from '../../hooks/use-weather';
import { LocationSearch } from './location-search';
import { CurrentWeather } from './current';
import { HourlyForecast } from './hourly';
import { DailyForecast } from './daily';
import '../../styles/WeatherWidget.css';

export interface WeatherWidgetProps extends WeatherWidgetConfig {}

export const WeatherWidget: React.FC<WeatherWidgetProps> = (config) => {
  const {
    googleMapsApiKey,
    units = 'imperial',
    showHourlyForecast = true,
    showDailyForecast = true,
    showAlerts = true,
    hourlyForecastHours = 12,
    dailyForecastDays = 7,
    theme = 'light',
    customStyles
  } = config;

  const [weatherService] = useState(() => new WeatherService(googleMapsApiKey, units));
  
  const {
    location,
    setLocation,
    getCurrentLocation,
    locationService,
    error: locationError
  } = useLocation(config);

  const {
    weatherData,
    loading,
    error: weatherError,
    refresh
  } = useWeather(location, config);

  const error = locationError || weatherError;

  const themeClass = theme === 'auto' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'theme-dark' : 'theme-light')
    : `theme-${theme}`;

  return (
    <div className={`weather-widget ${themeClass}`} style={customStyles}>
      <div className="weather-widget-header">
        <h1 className="widget-title">Weather Forecast</h1>
        <button 
          className="refresh-button" 
          onClick={refresh}
          disabled={loading}
          title="Refresh weather data"
        >
          🔄
        </button>
      </div>

      <LocationSearch
        locationService={locationService}
        onLocationSelect={setLocation}
        onUseCurrentLocation={getCurrentLocation}
      />

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {loading && !weatherData && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading weather data...</p>
        </div>
      )}

      {weatherData && (
        <div className="weather-content">
          <CurrentWeather
            weather={weatherData.current}
            location={weatherData.location}
            units={units}
            weatherService={weatherService}
          />

          {showAlerts && weatherData.alerts && weatherData.alerts.length > 0 && (
            <div className="weather-alerts">
              <h3 className="alerts-title">Active Weather Alerts</h3>
              {weatherData.alerts.map((alert, index) => (
                <div key={index} className={`alert alert-${alert.severity}`}>
                  <div className="alert-header">
                    <span className="alert-icon">⚠️</span>
                    <strong>{alert.event}</strong>
                  </div>
                  <p className="alert-description">{alert.description}</p>
                  <div className="alert-time">
                    {new Date(alert.start * 1000).toLocaleString()} - {new Date(alert.end * 1000).toLocaleString()}
                  </div>
                  {alert.centroid && (
                    <div className="alert-centroid">
                      <button
                        className="centroid-button"
                        onClick={() => setLocation({
                          lat: alert.centroid!.lat,
                          lng: alert.centroid!.lng,
                          name: `${alert.event} Center`
                        })}
                        title="View weather at alert center location"
                      >
                        📍 View Weather at Alert Center
                      </button>
                      <span className="centroid-coords">
                        ({alert.centroid.lat.toFixed(4)}, {alert.centroid.lng.toFixed(4)})
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {showHourlyForecast && weatherData.hourly.length > 0 && (
            <HourlyForecast
              forecast={weatherData.hourly}
              units={units}
              weatherService={weatherService}
              maxHours={hourlyForecastHours}
            />
          )}

          {showDailyForecast && weatherData.daily.length > 0 && (
            <DailyForecast
              forecast={weatherData.daily}
              units={units}
              weatherService={weatherService}
              maxDays={dailyForecastDays}
            />
          )}

          <div className="widget-footer">
            <p className="powered-by">
              Weather data from Google | Alerts from NOAA National Weather Service
            </p>
            <p className="last-updated">
              Last updated: {new Date(weatherData.current.timestamp * 1000).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherWidget;

