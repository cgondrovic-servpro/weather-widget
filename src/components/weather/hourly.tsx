/**
 * Hourly Forecast Component
 */

import React from 'react';
import { HourlyForecast as HourlyForecastType } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';

interface HourlyForecastProps {
  forecast: HourlyForecastType[];
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
  maxHours?: number;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({
  forecast,
  units,
  weatherService,
  maxHours = 12
}) => {
  const tempUnit = units === 'metric' ? '°C' : '°F';
  const displayForecast = forecast.slice(0, maxHours);

  const formatHour = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString() && 
        Math.abs(date.getTime() - now.getTime()) < 3600000) {
      return 'Now';
    }
    
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true
    });
  };

  return (
    <div className="hourly-forecast">
      <h3 className="forecast-title">Hourly Forecast</h3>
      <div className="hourly-scroll-container">
        {displayForecast.map((hour, index) => (
          <div key={index} className="hourly-item">
            <div className="hourly-time">{formatHour(hour.timestamp)}</div>
            <img
              src={weatherService.getWeatherIconUrl(hour.condition.icon)}
              alt={hour.condition.description}
              className="hourly-icon"
            />
            <div className="hourly-temp">{Math.round(hour.temp)}{tempUnit}</div>
            {hour.precipitationProbability > 0 && (
              <div className="hourly-precip">
                <span className="precip-icon">💧</span>
                <span className="precip-value">{Math.round(hour.precipitationProbability)}%</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

