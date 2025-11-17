/**
 * Weather Widget Package Entry Point
 */

export { WeatherWidget, type WeatherWidgetProps } from './components/weather/widget';
export { WeatherWidgetCompact, type WeatherWidgetCompactProps } from './components/weather/widget-compact';
export { WeatherModal } from './components/weather/modal';
export { CurrentWeather } from './components/weather/current';
export { HourlyForecast } from './components/weather/hourly';
export { DailyForecast } from './components/weather/daily';
export { LocationSearch } from './components/weather/location-search';

export { WeatherService } from './services/weather-service';
export { LocationService } from './services/location-service';

export { useWeather } from './hooks/use-weather';
export {
  useLocation,
  saveLocationToStorage,
  getLocationFromStorage,
  clearLocationFromStorage
} from './hooks/use-location';

export type {
  Location,
  WeatherCondition,
  CurrentWeather as CurrentWeatherData,
  HourlyForecast as HourlyForecastType,
  DailyForecast as DailyForecastType,
  WeatherData,
  WeatherAlert,
  WeatherWidgetConfig,
  GeocodeResult
} from './types/weather.types';

