/**
 * Weather data types and interfaces for the AI-enhanced weather widget
 */

export interface Location {
  lat: number;
  lng: number;
  name?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  cloudiness: number;
  visibility: number;
  uvIndex?: number;
  condition: WeatherCondition;
  sunrise?: number;
  sunset?: number;
  timestamp: number;
}

export interface HourlyForecast {
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  precipitationProbability: number;
  condition: WeatherCondition;
  windSpeed: number;
}

export interface DailyForecast {
  date: number;
  tempMax: number;
  tempMin: number;
  humidity: number;
  precipitationProbability: number;
  condition: WeatherCondition;
  windSpeed: number;
  uvIndex?: number;
  sunrise?: number;
  sunset?: number;
}

export interface WeatherData {
  location: Location;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alerts?: WeatherAlert[];
}

export interface WeatherAlert {
  event: string;
  start: number;
  end: number;
  description: string;
  severity: 'extreme' | 'severe' | 'moderate' | 'minor';
  centroid?: {
    lat: number;
    lng: number;
  };
}

export interface WeatherWidgetConfig {
  googleMapsApiKey: string; // Single API key for both Maps and Weather
  defaultLocation?: Location;
  units?: 'metric' | 'imperial';
  showHourlyForecast?: boolean;
  showDailyForecast?: boolean;
  showAlerts?: boolean;
  hourlyForecastHours?: number;
  dailyForecastDays?: number;
  refreshInterval?: number; // in minutes
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: React.CSSProperties;
}

export interface GeocodeResult {
  location: Location;
  formattedAddress: string;
}

