/**
 * Hybrid Weather Service
 * - Uses Google Weather API for current conditions (AI-enhanced)
 * - Uses OpenWeatherMap API for forecasts (until Google forecasts are available)
 * - Uses NOAA API for weather alerts (point-based query with centroid coordinates)
 */

import { WeatherData, Location, CurrentWeather, HourlyForecast, DailyForecast } from '../types/weather.types';
import { NOAAAlertService } from './noaa-alert-service';

const GOOGLE_WEATHER_BASE_URL = 'https://weather.googleapis.com/v1';
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

export class WeatherService {
  private googleApiKey: string;
  private openWeatherApiKey: string;
  private units: 'metric' | 'imperial';
  private alertService: NOAAAlertService;

  constructor(googleApiKey: string, openWeatherApiKey: string, units: 'metric' | 'imperial' = 'imperial') {
    this.googleApiKey = googleApiKey;
    this.openWeatherApiKey = openWeatherApiKey;
    this.units = units;
    this.alertService = new NOAAAlertService('WeatherWidget', 'weather@widget.app');
  }

  /**
   * Fetch complete weather data
   * Current: Google Weather API (AI-enhanced)
   * Forecasts: OpenWeatherMap (until Google forecasts available)
   * Alerts: NOAA National Weather Service API (point-based)
   */
  async getWeatherData(location: Location): Promise<WeatherData> {
    console.log('[WeatherService] Fetching weather data for location:', location);

    try {
      // Only fetch alerts for US locations (NOAA only covers United States)
      const isUSLocation = location.country === 'US' || location.country === 'USA';
      console.log('[WeatherService] Location country:', location.country, '- Fetching alerts:', isUSLocation);

      const [currentData, forecastData, alerts] = await Promise.all([
        this.getCurrentWeather(location),                     // Google API
        this.getForecastData(location),                      // OpenWeatherMap API
        isUSLocation ? this.alertService.getAlertsForLocation(location) : Promise.resolve([])  // NOAA API (US only)
      ]);

      console.log('[WeatherService] Alerts received from NOAA:', alerts);
      console.log('[WeatherService] Alerts count:', alerts.length);

      return {
        location,
        current: currentData,
        hourly: forecastData.hourly,
        daily: forecastData.daily,
        alerts: alerts.length > 0 ? alerts : undefined
      };
    } catch (error) {
      console.error('[WeatherService] Error fetching weather data:', error);
      throw new Error('Failed to fetch weather data');
    }
  }

  /**
   * Fetch current weather from Google Weather API
   */
  private async getCurrentWeather(location: Location): Promise<CurrentWeather> {
    const unitsSystem = this.units === 'metric' ? 'METRIC' : 'IMPERIAL';
    const url = `${GOOGLE_WEATHER_BASE_URL}/currentConditions:lookup?` +
      `location.latitude=${location.lat}&` +
      `location.longitude=${location.lng}&` +
      `unitsSystem=${unitsSystem}&` +
      `key=${this.googleApiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Weather API error: ${response.status}`);
    }

    const data = await response.json();

    const current: CurrentWeather = {
      temp: data.temperature?.degrees || 0,
      feelsLike: data.feelsLikeTemperature?.degrees || 0,
      humidity: data.relativeHumidity || 0,
      pressure: data.airPressure?.meanSeaLevelMillibars || 0,
      windSpeed: data.wind?.speed?.value || 0,
      windDirection: data.wind?.direction?.degrees || 0,
      cloudiness: data.cloudCover || 0,
      visibility: this.convertVisibility(data.visibility?.distance || 0, data.visibility?.unit || 'KILOMETERS'),
      uvIndex: data.uvIndex || 0,
      condition: {
        id: this.getConditionId(data.weatherCondition?.type),
        main: data.weatherCondition?.type || 'Unknown',
        description: data.weatherCondition?.description?.text || 'No description',
        icon: this.mapGoogleToOpenWeatherIcon(data.weatherCondition?.type, data.isDaytime)
      },
      timestamp: Date.parse(data.currentTime) / 1000
    };

    return current;
  }

  /**
   * Fetch forecast data from OpenWeatherMap
   */
  private async getForecastData(location: Location): Promise<{ hourly: HourlyForecast[]; daily: DailyForecast[] }> {
    const url = `${OPENWEATHER_BASE_URL}/forecast?lat=${location.lat}&lon=${location.lng}&units=${this.units}&appid=${this.openWeatherApiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Forecast API error: ${response.status}`);
    }

    const data = await response.json();

    // Process hourly forecast
    const hourly: HourlyForecast[] = data.list.slice(0, 16).map((item: any) => ({
      timestamp: item.dt,
      temp: item.main.temp,
      feelsLike: item.main.feels_like,
      humidity: item.main.humidity,
      precipitationProbability: (item.pop || 0) * 100,
      condition: {
        id: item.weather[0].id,
        main: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon
      },
      windSpeed: item.wind.speed
    }));

    // Process daily forecast
    const dailyMap = new Map<string, any[]>();
    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toISOString().split('T')[0];
      
      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, []);
      }
      dailyMap.get(dateKey)!.push(item);
    });

    const daily: DailyForecast[] = Array.from(dailyMap.entries()).slice(0, 7).map(([dateKey, items]) => {
      const temps = items.map(i => i.main.temp);
      const humidities = items.map(i => i.main.humidity);
      const pops = items.map(i => i.pop || 0);
      const winds = items.map(i => i.wind.speed);
      const middayItem = items[Math.floor(items.length / 2)];

      return {
        date: new Date(dateKey).getTime() / 1000,
        tempMax: Math.max(...temps),
        tempMin: Math.min(...temps),
        humidity: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
        precipitationProbability: Math.max(...pops) * 100,
        condition: {
          id: middayItem.weather[0].id,
          main: middayItem.weather[0].main,
          description: middayItem.weather[0].description,
          icon: middayItem.weather[0].icon
        },
        windSpeed: Math.round(winds.reduce((a, b) => a + b, 0) / winds.length)
      };
    });

    return { hourly, daily };
  }

  /**
   * Get weather icon URL (OpenWeatherMap format for consistency)
   */
  getWeatherIconUrl(iconCode: string, size: '2x' | '4x' = '2x'): string {
    return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
  }

  /**
   * Map Google weather condition to OpenWeatherMap icon code
   */
  private mapGoogleToOpenWeatherIcon(conditionType: string, isDaytime: boolean = true): string {
    const iconMap: { [key: string]: { day: string; night: string } } = {
      'CLEAR': { day: '01d', night: '01n' },
      'PARTLY_CLOUDY': { day: '02d', night: '02n' },
      'CLOUDY': { day: '04d', night: '04n' },
      'FOG': { day: '50d', night: '50n' },
      'RAIN': { day: '10d', night: '10n' },
      'DRIZZLE': { day: '09d', night: '09n' },
      'SNOW': { day: '13d', night: '13n' },
      'SLEET': { day: '13d', night: '13n' },
      'THUNDERSTORM': { day: '11d', night: '11n' },
      'HAIL': { day: '13d', night: '13n' },
      'DUST': { day: '50d', night: '50n' },
      'SMOKE': { day: '50d', night: '50n' },
      'HAZE': { day: '50d', night: '50n' },
      'WINDY': { day: '50d', night: '50n' }
    };

    const icons = iconMap[conditionType] || { day: '01d', night: '01n' };
    return isDaytime ? icons.day : icons.night;
  }

  /**
   * Map condition type to numeric ID
   */
  private getConditionId(conditionType: string): number {
    const idMap: { [key: string]: number } = {
      'CLEAR': 800,
      'PARTLY_CLOUDY': 801,
      'CLOUDY': 804,
      'FOG': 701,
      'RAIN': 500,
      'DRIZZLE': 300,
      'SNOW': 600,
      'SLEET': 611,
      'THUNDERSTORM': 200,
      'HAIL': 906,
      'DUST': 761,
      'SMOKE': 711,
      'HAZE': 721,
      'WINDY': 771
    };

    return idMap[conditionType] || 800;
  }

  /**
   * Convert visibility to meters
   */
  private convertVisibility(distance: number, unit: string): number {
    if (unit === 'MILES') {
      return distance * 1609.34;
    } else if (unit === 'KILOMETERS') {
      return distance * 1000;
    }
    return distance;
  }
}

