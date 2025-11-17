/**
 * Weather Modal Component
 * Full weather forecast display in a modal overlay
 */

import React from 'react';
import { WeatherData } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';
import { CurrentWeather } from './current';
import { HourlyForecast } from './hourly';
import { DailyForecast } from './daily';
import '../../styles/WeatherModal.css';

interface WeatherModalProps {
  isOpen: boolean;
  onClose: () => void;
  weatherData: WeatherData;
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
  onRefresh: () => void;
  onLocationChange?: (location: { lat: number; lng: number; name: string }) => void;
  loading?: boolean;
  showHourlyForecast?: boolean;
  showDailyForecast?: boolean;
  showAlerts?: boolean;
  hourlyForecastHours?: number;
  dailyForecastDays?: number;
  theme?: 'light' | 'dark' | 'auto';
  showRefreshButton?: boolean;
}

export const WeatherModal: React.FC<WeatherModalProps> = ({
  isOpen,
  onClose,
  weatherData,
  units,
  weatherService,
  onRefresh,
  onLocationChange,
  loading = false,
  showHourlyForecast = true,
  showDailyForecast = true,
  showAlerts = true,
  hourlyForecastHours = 12,
  dailyForecastDays = 7,
  theme = 'light',
  showRefreshButton = true
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const themeClass = theme === 'auto' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'theme-dark' : 'theme-light')
    : `theme-${theme}`;

  return (
    <div className="weather-modal-backdrop" onClick={handleBackdropClick}>
      <div className={`weather-modal ${themeClass}`}>
        <div className="weather-modal-header">
          <h2 className="weather-modal-title">Weather Forecast</h2>
          <div className="weather-modal-actions">
            {showRefreshButton && (
              <button
                className="modal-refresh-btn"
                onClick={onRefresh}
                disabled={loading}
                title="Refresh weather data"
              >
                🔄
              </button>
            )}
            <button
              className="modal-close-btn"
              onClick={onClose}
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="weather-modal-content">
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
                  {alert.centroid && onLocationChange && (
                    <div className="alert-centroid">
                      <button
                        className="centroid-button"
                        onClick={() => {
                          onLocationChange({
                            lat: alert.centroid!.lat,
                            lng: alert.centroid!.lng,
                            name: `${alert.event} Center`
                          });
                          onClose();
                        }}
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

          <div className="modal-footer">
            <p className="powered-by">
              Weather data from Google | Alerts from NOAA National Weather Service
            </p>
            <p className="last-updated">
              Last updated: {new Date(weatherData.current.timestamp * 1000).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

