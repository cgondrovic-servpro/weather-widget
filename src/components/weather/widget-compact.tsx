/**
 * Compact Weather Widget Component
 * Shows only current weather, opens modal for full forecast
 */

import React, { useState } from 'react';
import { WeatherWidgetConfig } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';
import { useLocation } from '../../hooks/use-location';
import { useWeather } from '../../hooks/use-weather';
import { WeatherModal } from './modal';
import '../../styles/WeatherWidgetCompact.css';

export interface WeatherWidgetCompactProps extends WeatherWidgetConfig {
  showLocationName?: boolean;
}

export const WeatherWidgetCompact: React.FC<WeatherWidgetCompactProps> = (config) => {
  const {
    googleMapsApiKey,
    units = 'imperial',
    showHourlyForecast = true,
    showDailyForecast = true,
    showAlerts = true,
    hourlyForecastHours = 12,
    dailyForecastDays = 7,
    theme = 'light',
    customStyles,
    showLocationName = true
  } = config;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [weatherService] = useState(() => new WeatherService(googleMapsApiKey, units));
  
  const {
    location,
    getCurrentLocation
  } = useLocation(config);

  const {
    weatherData,
    loading,
    error,
    refresh
  } = useWeather(location, config);

  // Load location: first from localStorage, then from current location if not found
  React.useEffect(() => {
    // If no location is set (localStorage was empty), get current location
    if (!location) {
      getCurrentLocation();
    }
  }, [location, getCurrentLocation]);

  const themeClass = theme === 'auto' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'theme-dark' : 'theme-light')
    : `theme-${theme}`;

  const tempUnit = units === 'metric' ? '°C' : '°F';

  const handleOpenModal = () => {
    if (!loading && !error && weatherData) {
      refresh(); // Auto-refresh when opening modal
      setIsModalOpen(true);
    }
  };

  // Get highest severity alert if any exist
  const getHighestSeverity = () => {
    if (!weatherData?.alerts || weatherData.alerts.length === 0) return null;
    
    const severityOrder = ['extreme', 'severe', 'moderate', 'minor', 'unknown'];
    for (const severity of severityOrder) {
      if (weatherData.alerts.some(alert => alert.severity === severity)) {
        return severity;
      }
    }
    return 'unknown';
  };

  const highestSeverity = getHighestSeverity();
  const alertCount = weatherData?.alerts?.length || 0;

  return (
    <>
      <div 
        className={`weather-widget-compact ${themeClass}`} 
        style={customStyles}
        onClick={handleOpenModal}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleOpenModal();
          }
        }}
      >
        {/* Alert Badge */}
        {alertCount > 0 && (
          <div className={`alert-badge alert-badge-${highestSeverity}`} title={`${alertCount} active weather alert${alertCount > 1 ? 's' : ''}`}>
            <span className="alert-badge-icon">⚠️</span>
            <span className="alert-badge-count">{alertCount}</span>
          </div>
        )}

        {loading && !weatherData && (
          <div className="compact-loading">
            <div className="compact-spinner"></div>
            <p>Loading...</p>
          </div>
        )}

        {error && (
          <div className="compact-error">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {weatherData && (
          <>
            {showLocationName && location?.name && (
              <div className="compact-location">
                <span className="location-icon">📍</span>
                <span className="location-name">{location.name}</span>
              </div>
            )}
            
            <div className="compact-main">
              <div className="compact-icon-container">
                <img
                  src={weatherService.getWeatherIconUrl(weatherData.current.condition.icon)}
                  alt={weatherData.current.condition.description}
                  className="compact-icon"
                />
              </div>
              
              <div className="compact-info">
                <div className="compact-temp">
                  {Math.round(weatherData.current.temp)}{tempUnit}
                </div>
                <div className="compact-condition">
                  {weatherData.current.condition.description}
                </div>
                <div className="compact-details">
                  <span title="Humidity">💧 {weatherData.current.humidity}%</span>
                  <span title="Wind">💨 {Math.round(weatherData.current.windSpeed)} {units === 'metric' ? 'km/h' : 'mph'}</span>
                </div>
              </div>
            </div>

            <div className="compact-hint">
              Click for detailed forecast →
            </div>
          </>
        )}
      </div>

      {weatherData && (
        <WeatherModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          weatherData={weatherData}
          units={units}
          weatherService={weatherService}
          onRefresh={refresh}
          loading={loading}
          showHourlyForecast={showHourlyForecast}
          showDailyForecast={showDailyForecast}
          showAlerts={showAlerts}
          hourlyForecastHours={hourlyForecastHours}
          dailyForecastDays={dailyForecastDays}
          theme={theme}
          showRefreshButton={false}
        />
      )}
    </>
  );
};

export default WeatherWidgetCompact;

