/**
 * Current Weather Display Component
 */

import React from 'react';
import { CurrentWeather as CurrentWeatherType, Location } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';

interface CurrentWeatherProps {
  weather: CurrentWeatherType;
  location: Location;
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({
  weather,
  location,
  units,
  weatherService
}) => {
  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'km/h' : 'mph';

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getWindDirection = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  return (
    <div className="current-weather">
      <div className="location-header">
        <h2 className="location-name">{location.name || `${location.lat.toFixed(2)}, ${location.lng.toFixed(2)}`}</h2>
        <p className="update-time">Updated: {formatTime(weather.timestamp)}</p>
      </div>

      <div className="weather-main">
        <div className="weather-icon-container">
          <img
            src={weatherService.getWeatherIconUrl(weather.condition.icon)}
            alt={weather.condition.description}
            className="weather-icon-large"
          />
        </div>
        
        <div className="weather-temp-container">
          <div className="temp-main">{Math.round(weather.temp)}{tempUnit}</div>
          <div className="temp-feels-like">Feels like {Math.round(weather.feelsLike)}{tempUnit}</div>
          <div className="weather-description">{weather.condition.description}</div>
        </div>
      </div>

      <div className="weather-details">
        <div className="detail-item">
          <span className="detail-icon">💧</span>
          <div className="detail-content">
            <div className="detail-label">Humidity</div>
            <div className="detail-value">{weather.humidity}%</div>
          </div>
        </div>

        <div className="detail-item">
          <span className="detail-icon">💨</span>
          <div className="detail-content">
            <div className="detail-label">Wind</div>
            <div className="detail-value">
              {Math.round(weather.windSpeed)} {speedUnit} {getWindDirection(weather.windDirection)}
            </div>
          </div>
        </div>

        <div className="detail-item">
          <span className="detail-icon">🌡️</span>
          <div className="detail-content">
            <div className="detail-label">Pressure</div>
            <div className="detail-value">{weather.pressure} hPa</div>
          </div>
        </div>

        <div className="detail-item">
          <span className="detail-icon">👁️</span>
          <div className="detail-content">
            <div className="detail-label">Visibility</div>
            <div className="detail-value">{(weather.visibility / 1000).toFixed(1)} km</div>
          </div>
        </div>

        {weather.sunrise && weather.sunset && (
          <>
            <div className="detail-item">
              <span className="detail-icon">🌅</span>
              <div className="detail-content">
                <div className="detail-label">Sunrise</div>
                <div className="detail-value">{formatTime(weather.sunrise)}</div>
              </div>
            </div>

            <div className="detail-item">
              <span className="detail-icon">🌇</span>
              <div className="detail-content">
                <div className="detail-label">Sunset</div>
                <div className="detail-value">{formatTime(weather.sunset)}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

