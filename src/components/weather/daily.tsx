/**
 * Daily Forecast Component
 */

import React from 'react';
import { DailyForecast as DailyForecastType } from '../../types/weather.types';
import { WeatherService } from '../../services/weather-service';

interface DailyForecastProps {
  forecast: DailyForecastType[];
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
  maxDays?: number;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({
  forecast,
  units,
  weatherService,
  maxDays = 7
}) => {
  const tempUnit = units === 'metric' ? '°C' : '°F';
  const displayForecast = forecast.slice(0, maxDays);

  const formatDay = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }
    
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="daily-forecast">
      <h3 className="forecast-title">7-Day Forecast</h3>
      <div className="daily-list">
        {displayForecast.map((day, index) => (
          <div key={index} className="daily-item">
            <div className="daily-date">{formatDay(day.date)}</div>
            
            <div className="daily-icon-container">
              <img
                src={weatherService.getWeatherIconUrl(day.condition.icon)}
                alt={day.condition.description}
                className="daily-icon"
              />
            </div>
            
            <div className="daily-condition">{day.condition.main}</div>
            
            <div className="daily-temps">
              <span className="temp-high">{Math.round(day.tempMax)}{tempUnit}</span>
              <span className="temp-divider">/</span>
              <span className="temp-low">{Math.round(day.tempMin)}{tempUnit}</span>
            </div>
            
            <div className="daily-details">
              <span 
                className="daily-precip" 
                title="Precipitation"
                style={{ 
                  visibility: day.precipitationProbability > 0 ? 'visible' : 'hidden' 
                }}
              >
                💧 {Math.round(day.precipitationProbability || 0)}%
              </span>
              <span className="daily-humidity" title="Humidity">
                💨 {day.humidity}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

