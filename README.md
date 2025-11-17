# AI-Enhanced Weather Widget

A modern, customizable React weather widget built with TypeScript and powered by AI-enhanced weather data. Features Google Maps Platform integration for intelligent location services.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.3.3-blue.svg)

## 🌟 Features

- ✨ **Google Weather API**: Powered by Google's AI-enhanced weather predictions
- 🗺️ **Google Maps Integration**: Smart location search with autocomplete
- 🌡️ **Current Weather**: Real-time temperature, humidity, wind, and more
- ⏰ **Hourly Forecast**: Up to 240-hour (10-day) detailed predictions
- 📅 **10-Day Forecast**: Extended daily weather outlook
- 🚨 **NOAA Weather Alerts**: Real-time flood, wildfire, tornado, and severe weather warnings with visual alert badges
- 🎯 **Coordinate Input**: Search by city, zip code, or lat/lng coordinates
- 📍 **Auto-Location**: Automatic current location detection
- 🌓 **Theme Support**: Light, dark, and auto themes
- 📱 **Fully Responsive**: Perfect on desktop, tablet, and mobile
- 🎨 **Customizable**: Easy styling and configuration options
- 🔐 **Single API Key**: One Google Maps Platform key for everything
- 💼 **Two Widget Modes**: Full widget and compact widget for different use cases

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Setup in 5 Minutes

1. **Get Google Maps Platform API Key** from [Google Cloud Console](https://console.cloud.google.com/)
2. **Enable 4 APIs**: Weather API, Maps JavaScript API, Places API, Geocoding API
3. **Enable Billing** (required for Weather API, you get $200/month free credit)
4. **Configure your key**:

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your API key
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

5. **Run the app**:

```bash
npm run dev
```

📖 **For detailed setup instructions, see [GETTING_STARTED.md](GETTING_STARTED.md)**

### Basic Usage

```typescript
import { WeatherWidget, WeatherWidgetCompact } from './components/weather';

// Full widget - complete weather interface
function App() {
  return (
    <WeatherWidget
      googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      units="imperial"
      theme="auto"
    />
  );
}

// Compact widget - minimal interface, click to expand
function Dashboard() {
  return (
    <WeatherWidgetCompact
      googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      units="imperial"
      theme="auto"
      showLocationName={true}
    />
  );
}
```

## 📦 Component API

### WeatherWidget Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `googleMapsApiKey` | `string` | **required** | Google Maps Platform API key (includes Weather API) |
| `defaultLocation` | `Location` | `undefined` | Initial location to display |
| `units` | `'metric' \| 'imperial'` | `'imperial'` | Temperature units |
| `showHourlyForecast` | `boolean` | `true` | Show hourly forecast section |
| `showDailyForecast` | `boolean` | `true` | Show daily forecast section |
| `showAlerts` | `boolean` | `true` | Show weather alerts |
| `hourlyForecastHours` | `number` | `12` | Number of hourly forecast items |
| `dailyForecastDays` | `number` | `7` | Number of daily forecast items |
| `refreshInterval` | `number` | `undefined` | Auto-refresh interval (minutes) |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Color theme |
| `customStyles` | `React.CSSProperties` | `undefined` | Custom CSS styles |

### Location Object

```typescript
interface Location {
  lat: number;        // Latitude
  lng: number;        // Longitude
  name?: string;      // Display name
  city?: string;      // City name
  state?: string;     // State/province
  country?: string;   // Country code
}
```

## 🎯 Widget Modes

### Full Widget
Complete weather interface with all features visible:
- Location search bar
- Current weather conditions
- Hourly forecast (inline)
- Daily forecast (inline)
- Weather alerts (if any)

**Best for:** Main weather pages, dedicated weather sections

### Compact Widget
Minimal interface perfect for sidebars and dashboards:
- Shows current weather only
- Visual alert badge (if weather alerts exist)
- Click to open modal with full forecast
- Auto-detects location
- No search bar (cleaner UI)

**Best for:** Dashboards, sidebars, toolbars, showing multiple locations

See [COMPACT_WIDGET_GUIDE.md](COMPACT_WIDGET_GUIDE.md) for detailed documentation.

## 🎨 Customization

### Custom Styling

```typescript
<WeatherWidget
  googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY"
  customStyles={{
    maxWidth: '800px',
    margin: '20px auto',
    fontFamily: 'Inter, sans-serif'
  }}
/>
```

### Theme Customization

The widget uses CSS variables for easy theming:

```css
.weather-widget {
  --primary-color: #2563eb;
  --secondary-color: #3b82f6;
  --background-color: #ffffff;
  --surface-color: #f9fafb;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
}
```

## 🏗️ Project Structure

```
weather-widget/
├── src/
│   ├── components/
│   │   ├── WeatherWidget.tsx      # Main widget component
│   │   ├── CurrentWeather.tsx     # Current conditions display
│   │   ├── HourlyForecast.tsx     # Hourly forecast list
│   │   ├── DailyForecast.tsx      # Daily forecast list
│   │   └── LocationSearch.tsx     # Location search with autocomplete
│   ├── hooks/
│   │   ├── useWeather.ts          # Weather data management
│   │   └── useLocation.ts         # Location management
│   ├── services/
│   │   ├── weatherService.ts      # Weather API integration
│   │   └── locationService.ts     # Google Maps integration
│   ├── types/
│   │   └── weather.types.ts       # TypeScript definitions
│   ├── styles/
│   │   └── WeatherWidget.css      # Component styles
│   ├── example/
│   │   ├── App.tsx                # Example application
│   │   └── App.css                # Example styles
│   └── index.ts                   # Package entry point
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🔧 Development

### Run Development Server

```bash
npm run dev
```

The example app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Type Checking

```bash
npm run type-check
```

## 🌐 API Integration

### Google Weather API

The widget uses Google's Weather API ([documentation](https://developers.google.com/maps/documentation/weather)), which provides:

- **Current conditions**: Real-time weather data with AI-enhanced predictions
- **Hourly forecasts**: Up to 240 hours (10 days) of detailed hourly predictions
- **Daily forecasts**: Up to 10 days of daily weather outlook
- **Historical data**: Past 24 hours of weather history

### NOAA Weather Alerts (FREE - US Only)

Real-time weather alerts from the National Weather Service:

- **Flood Warnings**: Flash floods, river flooding, excessive rain
- **Wildfire Alerts**: Red flag warnings, fire weather watches
- **Severe Weather**: Tornadoes, thunderstorms, hurricanes
- **Winter Weather**: Blizzards, ice storms, winter storm warnings
- **Extreme Temperature**: Heat advisories, freeze warnings
- **100+ Alert Types**: Comprehensive coverage for US locations
- **Smart Fetching**: Automatically skips non-US locations to save bandwidth

**Test Active Alerts:**
- 🔗 **Check Current Alerts**: https://api.weather.gov/alerts/active
- 🔗 **By State**: https://api.weather.gov/alerts/active?area=CA (replace CA with state code)
- 🔗 **Visual Map**: https://www.weather.gov/

**Common Test Locations:**
- **California (Floods)**: Los Angeles `34.0522, -118.2437`
- **Great Lakes (Gale)**: Traverse City, MI `44.7631, -85.6206`
- **Tornado Alley**: Oklahoma City `35.4676, -97.5164`
- **Hurricane Zone**: Miami, FL `25.7617, -80.1918`

### Google Maps Platform

Google Maps provides intelligent location services:

- Geocoding and reverse geocoding
- Places autocomplete with smart suggestions
- Location search with coordinates

### Coordinate Input

Search for weather using **multiple input formats**:

**Supported Formats:**
- **City, State**: `Miami, FL` or `Los Angeles, California`
- **Zip Code**: `90210` or `31021`
- **Coordinates**: `34.0522, -118.2437` or `34.0522 -118.2437` (comma or space separator)
- **PolyCentroid**: Copy coordinates from NOAA alerts

**How to use coordinates:**
1. Type or paste: `34.0522, -118.2437` or `34.0522 -118.2437`
2. See suggestion: `📍 Coordinates: 34.0522, -118.2437`
3. Press **Enter** or click suggestion
4. Widget reverse geocodes to city name
5. Displays weather at exact location

**Example with alert centroids:**
```
1. See alert centroid: (32.5759, -82.9435)
2. Copy and paste into search box
3. Press Enter
4. View weather at alert center
```

## 💡 Use Cases for SERVPRO

This weather widget is specifically designed to support SERVPRO's operations:

1. **Storm Tracking**: Monitor incoming severe weather for service preparation
2. **Flood Prediction**: Track precipitation probability and amounts
3. **Freeze Warnings**: Monitor temperature drops for pipe freeze prevention
4. **Humidity Monitoring**: Track conditions conducive to mold growth
5. **Customer Alerts**: Provide proactive weather-related service recommendations
6. **Service Optimization**: Plan routes and resource allocation based on weather

## 📱 Responsive Design

The widget is fully responsive and works seamlessly across:

- Desktop (1024px+)
- Tablet (768px - 1024px)
- Mobile (320px - 768px)

## 🔐 Security Notes

- Never commit API keys to version control
- Use environment variables for production deployments
- Restrict your Google Maps Platform API key to:
  - Specific domains (HTTP referrers)
  - Only the required APIs (Weather, Maps JavaScript, Places, Geocoding)
- Monitor usage in Google Cloud Console to avoid unexpected charges
- Implement client-side caching to reduce API calls

## 🤝 Contributing

This is a custom solution built for SERVPRO. For modifications or enhancements, please follow these guidelines:

1. Maintain TypeScript strict mode
2. Follow the existing code structure
3. Add appropriate type definitions
4. Test responsive design thoroughly
5. Document new features

## 📄 License

MIT License - feel free to use and modify for your needs.

## 📚 Documentation

- **[GETTING_STARTED.md](GETTING_STARTED.md)** - Complete setup guide with troubleshooting
- **[COMPACT_WIDGET_GUIDE.md](COMPACT_WIDGET_GUIDE.md)** - Compact widget documentation and examples
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete API reference
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Common issues and solutions
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Technical architecture and design patterns

## 🙋 Support

For questions or issues:

1. Check **[GETTING_STARTED.md](GETTING_STARTED.md)** for setup instructions
2. Review **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** for common issues
3. Check the example implementation in `src/example/`
4. Review TypeScript types in `src/types/weather.types.ts`
5. Consult API documentation:
   - [Google Weather API](https://developers.google.com/maps/documentation/weather)
   - [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript)
   - [Google Places API](https://developers.google.com/maps/documentation/places/web-service)

## 🔮 Future Enhancements

Potential additions for future versions:

- [ ] Weather radar integration
- [ ] Extended historical weather data (beyond 24 hours)
- [x] ~~Weather alerts and warnings~~ ✅ **COMPLETED - NOAA alerts integrated**
- [ ] Multiple location tracking
- [ ] Weather notifications/webhooks
- [ ] Data export capabilities
- [ ] Integration with SERVPRO CRM systems
- [ ] Air quality data integration
- [ ] International weather alert sources (Canada, UK, etc.)

## 🎯 Why This Solution?

This custom widget provides:

1. **Google-Powered**: Uses Google's official Weather API with AI-enhanced predictions
2. **Unified Platform**: Single API key for all Google services (Maps, Weather, Places)
3. **Full Control**: Complete customization for SERVPRO's specific needs
4. **Modern Stack**: Built with React + TypeScript for maintainability
5. **Production Ready**: Comprehensive error handling and loading states
6. **Scalable**: Modular architecture for easy enhancements
7. **Cost Effective**: Consolidated billing through Google Cloud Platform

---

Built with ❤️ for SERVPRO | Powered by Google Weather API

