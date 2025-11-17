# Weather Widget API Documentation

Complete API reference for the Weather Widget components, hooks, and services.

## Table of Contents

- [Components](#components)
  - [WeatherWidget](#weatherwidget)
  - [CurrentWeather](#currentweather)
  - [HourlyForecast](#hourlyforecast)
  - [DailyForecast](#dailyforecast)
  - [LocationSearch](#locationsearch)
- [Hooks](#hooks)
  - [useWeather](#useweather)
  - [useLocation](#uselocation)
- [Services](#services)
  - [WeatherService](#weatherservice)
  - [LocationService](#locationservice)
- [Types](#types)

---

## Components

### WeatherWidget

The main component that orchestrates all weather widget functionality.

#### Props

```typescript
interface WeatherWidgetProps {
  // Required
  apiKey: string;
  googleMapsApiKey: string;
  
  // Optional
  defaultLocation?: Location;
  units?: 'metric' | 'imperial';
  showHourlyForecast?: boolean;
  showDailyForecast?: boolean;
  showAlerts?: boolean;
  hourlyForecastHours?: number;
  dailyForecastDays?: number;
  refreshInterval?: number;
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: React.CSSProperties;
}
```

#### Usage

```typescript
import { WeatherWidget } from 'weather-widget';

<WeatherWidget
  apiKey="your-openweather-api-key"
  googleMapsApiKey="your-google-maps-key"
  defaultLocation={{
    lat: 40.7128,
    lng: -74.0060,
    name: 'New York, NY'
  }}
  units="imperial"
  theme="auto"
/>
```

---

### CurrentWeather

Displays current weather conditions.

#### Props

```typescript
interface CurrentWeatherProps {
  weather: CurrentWeather;
  location: Location;
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
}
```

#### Usage

```typescript
import { CurrentWeather } from 'weather-widget';

<CurrentWeather
  weather={currentWeatherData}
  location={locationData}
  units="imperial"
  weatherService={weatherServiceInstance}
/>
```

---

### HourlyForecast

Displays hourly weather forecast.

#### Props

```typescript
interface HourlyForecastProps {
  forecast: HourlyForecast[];
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
  maxHours?: number;
}
```

#### Usage

```typescript
import { HourlyForecast } from 'weather-widget';

<HourlyForecast
  forecast={hourlyData}
  units="imperial"
  weatherService={weatherServiceInstance}
  maxHours={12}
/>
```

---

### DailyForecast

Displays daily weather forecast.

#### Props

```typescript
interface DailyForecastProps {
  forecast: DailyForecast[];
  units: 'metric' | 'imperial';
  weatherService: WeatherService;
  maxDays?: number;
}
```

#### Usage

```typescript
import { DailyForecast } from 'weather-widget';

<DailyForecast
  forecast={dailyData}
  units="imperial"
  weatherService={weatherServiceInstance}
  maxDays={7}
/>
```

---

### LocationSearch

Location search with Google Maps autocomplete.

#### Props

```typescript
interface LocationSearchProps {
  locationService: LocationService;
  onLocationSelect: (location: Location) => void;
  onUseCurrentLocation: () => void;
  className?: string;
}
```

#### Usage

```typescript
import { LocationSearch } from 'weather-widget';

<LocationSearch
  locationService={locationServiceInstance}
  onLocationSelect={(location) => console.log(location)}
  onUseCurrentLocation={() => getCurrentLocation()}
/>
```

---

## Hooks

### useWeather

Hook for managing weather data fetching and state.

#### Parameters

```typescript
function useWeather(
  location: Location | null,
  config: WeatherWidgetConfig
): UseWeatherReturn
```

#### Returns

```typescript
interface UseWeatherReturn {
  weatherData: WeatherData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}
```

#### Usage

```typescript
import { useWeather } from 'weather-widget';

const { weatherData, loading, error, refresh } = useWeather(
  currentLocation,
  config
);
```

---

### useLocation

Hook for managing location services.

#### Parameters

```typescript
function useLocation(
  config: WeatherWidgetConfig
): UseLocationReturn
```

#### Returns

```typescript
interface UseLocationReturn {
  location: Location | null;
  setLocation: (location: Location) => void;
  getCurrentLocation: () => Promise<void>;
  searchLocation: (query: string) => Promise<GeocodeResult[]>;
  locationService: LocationService;
  error: string | null;
}
```

#### Usage

```typescript
import { useLocation } from 'weather-widget';

const {
  location,
  setLocation,
  getCurrentLocation,
  searchLocation,
  error
} = useLocation(config);
```

---

## Services

### WeatherService

Service for fetching weather data from APIs.

#### Constructor

```typescript
constructor(apiKey: string, units?: 'metric' | 'imperial')
```

#### Methods

##### getWeatherData

```typescript
async getWeatherData(location: Location): Promise<WeatherData>
```

Fetches complete weather data for a location.

**Parameters:**
- `location`: Location object with lat/lng

**Returns:** Complete weather data including current, hourly, and daily forecasts

**Example:**
```typescript
const weatherService = new WeatherService('your-api-key', 'imperial');
const data = await weatherService.getWeatherData({
  lat: 40.7128,
  lng: -74.0060
});
```

##### getWeatherIconUrl

```typescript
getWeatherIconUrl(iconCode: string, size?: '2x' | '4x'): string
```

Gets the URL for a weather icon.

**Parameters:**
- `iconCode`: Weather icon code from API
- `size`: Icon size ('2x' or '4x')

**Returns:** Icon URL

**Example:**
```typescript
const iconUrl = weatherService.getWeatherIconUrl('10d', '4x');
```

---

### LocationService

Service for Google Maps location features.

#### Constructor

```typescript
constructor(apiKey: string)
```

#### Methods

##### initialize

```typescript
async initialize(): Promise<void>
```

Initializes Google Maps services.

**Example:**
```typescript
const locationService = new LocationService('your-google-maps-key');
await locationService.initialize();
```

##### getCurrentLocation

```typescript
async getCurrentLocation(): Promise<Location>
```

Gets user's current location using browser geolocation.

**Returns:** Current location with coordinates and name

**Example:**
```typescript
const currentLoc = await locationService.getCurrentLocation();
```

##### searchLocations

```typescript
async searchLocations(query: string): Promise<GeocodeResult[]>
```

Searches for locations by name.

**Parameters:**
- `query`: Search query (e.g., "New York" or "90210")

**Returns:** Array of matching locations

**Example:**
```typescript
const results = await locationService.searchLocations('San Francisco');
```

##### reverseGeocode

```typescript
async reverseGeocode(location: Location): Promise<GeocodeResult>
```

Converts coordinates to location name.

**Parameters:**
- `location`: Location with lat/lng coordinates

**Returns:** Geocode result with formatted address

**Example:**
```typescript
const result = await locationService.reverseGeocode({
  lat: 40.7128,
  lng: -74.0060
});
```

##### getAutocompletePredictions

```typescript
async getAutocompletePredictions(
  input: string
): Promise<google.maps.places.AutocompletePrediction[]>
```

Gets autocomplete predictions for location search.

**Parameters:**
- `input`: User's search input

**Returns:** Array of autocomplete predictions

**Example:**
```typescript
const predictions = await locationService.getAutocompletePredictions('New');
```

---

## Types

### Location

```typescript
interface Location {
  lat: number;
  lng: number;
  name?: string;
  city?: string;
  state?: string;
  country?: string;
}
```

### WeatherCondition

```typescript
interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}
```

### CurrentWeather

```typescript
interface CurrentWeather {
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
```

### HourlyForecast

```typescript
interface HourlyForecast {
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  precipitationProbability: number;
  condition: WeatherCondition;
  windSpeed: number;
}
```

### DailyForecast

```typescript
interface DailyForecast {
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
```

### WeatherData

```typescript
interface WeatherData {
  location: Location;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alerts?: WeatherAlert[];
}
```

### WeatherAlert

```typescript
interface WeatherAlert {
  event: string;
  start: number;
  end: number;
  description: string;
  severity: 'extreme' | 'severe' | 'moderate' | 'minor';
}
```

### WeatherWidgetConfig

```typescript
interface WeatherWidgetConfig {
  apiKey: string;
  googleMapsApiKey: string;
  defaultLocation?: Location;
  units?: 'metric' | 'imperial';
  showHourlyForecast?: boolean;
  showDailyForecast?: boolean;
  showAlerts?: boolean;
  hourlyForecastHours?: number;
  dailyForecastDays?: number;
  refreshInterval?: number;
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: React.CSSProperties;
}
```

### GeocodeResult

```typescript
interface GeocodeResult {
  location: Location;
  formattedAddress: string;
}
```

---

## Error Handling

All async methods can throw errors. Always wrap in try-catch:

```typescript
try {
  const data = await weatherService.getWeatherData(location);
} catch (error) {
  console.error('Failed to fetch weather:', error);
  // Handle error appropriately
}
```

## Rate Limiting

Be mindful of API rate limits:

- **OpenWeatherMap Free Tier**: 1,000 calls/day
- **Google Maps**: Monitor usage in Google Cloud Console

Use the `refreshInterval` prop wisely to avoid hitting limits.

---

## Examples

### Complete Integration Example

```typescript
import React from 'react';
import {
  WeatherWidget,
  useWeather,
  useLocation,
  WeatherService,
  LocationService
} from 'weather-widget';

function MyWeatherApp() {
  // Simple integration
  return (
    <WeatherWidget
      apiKey={process.env.REACT_APP_WEATHER_KEY}
      googleMapsApiKey={process.env.REACT_APP_MAPS_KEY}
      units="imperial"
      theme="auto"
    />
  );
}

function CustomWeatherApp() {
  // Advanced integration with custom logic
  const config = {
    apiKey: process.env.REACT_APP_WEATHER_KEY,
    googleMapsApiKey: process.env.REACT_APP_MAPS_KEY,
    units: 'imperial' as const
  };

  const { location, getCurrentLocation } = useLocation(config);
  const { weatherData, loading, error } = useWeather(location, config);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Weather for {location?.name}</h1>
      {weatherData && (
        <div>
          <p>Temperature: {weatherData.current.temp}°F</p>
          <p>Conditions: {weatherData.current.condition.description}</p>
        </div>
      )}
    </div>
  );
}
```

---

For more examples, see the `src/example/` directory in the project.

