/**
 * Example App demonstrating Weather Widget usage
 */

import { useState } from 'react';
import { WeatherWidget } from '../components/weather/widget';
import { WeatherWidgetCompact } from '../components/weather/widget-compact';
import './App.css';

// Example configuration for the weather widget
const WEATHER_CONFIG = {
  // Google Maps Platform API key (from environment variable)
  // Create a .env file from .env.example and add your key
  googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY',
  
  // Optional: Set a default location (only for full widget demo)
  // Compact widget will auto-detect user's current location
  defaultLocation: {
    lat: 40.7128,
    lng: -74.0060,
    name: 'New York, NY'
  },
  
  // Optional: Units (metric or imperial)
  units: 'imperial' as const,
  
  // Optional: Show/hide forecast sections
  showHourlyForecast: true,
  showDailyForecast: true,
  showAlerts: true,
  
  // Optional: Forecast limits
  hourlyForecastHours: 12,
  dailyForecastDays: 7,
  
  // Optional: Auto-refresh interval (in minutes)
  refreshInterval: 15,
  
  // Optional: Theme (light, dark, or auto)
  theme: 'auto' as const,
  
  // Optional: Custom styles
  customStyles: {
    maxWidth: '600px',
    margin: '0 auto'
  }
};

function App() {
  // Check if API key is configured
  const isConfigured = WEATHER_CONFIG.googleMapsApiKey && 
    WEATHER_CONFIG.googleMapsApiKey !== 'YOUR_GOOGLE_MAPS_API_KEY';

  const [widgetType, setWidgetType] = useState<'full' | 'compact'>('compact');

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Widget</h1>
        <p>Built with React + TypeScript + Google Maps Platform</p>
      </header>

      <main className="app-main">
        {!isConfigured && (
          <div className="config-warning">
            <h2>⚠️ API Key Required</h2>
            <p>Please configure your Google Maps API key to use this widget:</p>
            <ol>
              <li>Copy <code>.env.example</code> to <code>.env</code></li>
              <li>Add your Google Maps Platform API key to <code>.env</code></li>
              <li>Enable required APIs: Weather, Maps JavaScript, Places, Geocoding</li>
              <li>Restart the development server</li>
            </ol>
            <p>
              <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">
                Get API Key →
              </a>
            </p>
          </div>
        )}

        {isConfigured && (
          <>
            <div className="widget-selector">
              <button 
                className={`selector-btn ${widgetType === 'full' ? 'active' : ''}`}
                onClick={() => setWidgetType('full')}
              >
                Full Widget
              </button>
              <button 
                className={`selector-btn ${widgetType === 'compact' ? 'active' : ''}`}
                onClick={() => setWidgetType('compact')}
              >
                Compact Widget
              </button>
            </div>

            {widgetType === 'full' ? (
              <WeatherWidget {...WEATHER_CONFIG} />
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                <WeatherWidgetCompact 
                  googleMapsApiKey={WEATHER_CONFIG.googleMapsApiKey}
                  units={WEATHER_CONFIG.units}
                  theme={WEATHER_CONFIG.theme}
                  showLocationName={true}
                  showHourlyForecast={WEATHER_CONFIG.showHourlyForecast}
                  showDailyForecast={WEATHER_CONFIG.showDailyForecast}
                  showAlerts={WEATHER_CONFIG.showAlerts}
                  hourlyForecastHours={WEATHER_CONFIG.hourlyForecastHours}
                  dailyForecastDays={WEATHER_CONFIG.dailyForecastDays}
                  refreshInterval={WEATHER_CONFIG.refreshInterval}
                  // No defaultLocation - will use user's current location
                />
              </div>
            )}
          </>
        )}

        <div className="app-info">
          <h2>Features</h2>
          {/* <ul>
            <li>✨ AI-powered weather predictions</li>
            <li>🗺️ Google Maps location services</li>
            <li>🌡️ Current weather conditions</li>
            <li>⏰ Hourly forecast (up to 240 hours)</li>
            <li>📅 10-day daily forecast</li>
            <li>🔍 Smart location search with autocomplete</li>
            <li>📍 Current location detection</li>
            <li>🌓 Light/dark theme support</li>
            <li>📱 Fully responsive design</li>
            <li>🎯 Two widget modes: Full & Compact</li>
          </ul> */}

          <h2>Widget Modes</h2>
          <h3>Full Widget</h3>
          <p>Complete weather interface with location search and all forecast data displayed.</p>
          
          <h3>Compact Widget</h3>
          <p>Small, clickable widget showing current weather. Click to open a modal with full forecast details.</p>
          <ul>
            <li>Perfect for sidebars and dashboards</li>
            <li>No location search input (cleaner UI)</li>
            <li>Includes refresh button in modal</li>
            <li>Auto-detects current location on mount</li>
          </ul>

          <h2>Getting Started</h2>
          <ol>
            <li>Get a Google Maps Platform API key from <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
            <li>Enable the following APIs:
              <ul>
                <li>Weather API</li>
                <li>Maps JavaScript API</li>
                <li>Places API</li>
                <li>Geocoding API</li>
              </ul>
            </li>
            <li>Replace the placeholder API key in this example</li>
            <li>Customize the configuration to your needs</li>
          </ol>

          <h2>Integration with SERVPRO</h2>
          <p>
            This widget is designed to integrate seamlessly with your existing React ecosystem.
            The AI-powered weather data helps identify potential weather-related damage scenarios
            and can be used to:
          </p>
          <ul>
            <li>Alert customers about severe weather conditions</li>
            <li>Predict potential water damage from storms</li>
            <li>Track temperature fluctuations for freeze warnings</li>
            <li>Monitor humidity levels for mold prevention</li>
            <li>Provide proactive service recommendations</li>
          </ul>
        </div>
      </main>

      <footer className="app-footer">
        <p>Powered by AI-Enhanced Weather Data</p>
      </footer>
    </div>
  );
}

export default App;

