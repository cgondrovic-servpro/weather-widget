# Compact Weather Widget Guide

## 🎯 Overview

The **Compact Weather Widget** is a small, clickable widget perfect for sidebars, dashboards, and minimal interfaces. It shows current weather at a glance and opens a modal for full forecast details.

## ✨ Features

- **Small footprint**: Only shows current weather
- **Visual alert badge**: Color-coded badge appears when weather alerts are active
- **Click to expand**: Opens modal with full forecast and alert details
- **No location search**: Cleaner UI, auto-detects location
- **Refresh button**: In the modal
- **Fully responsive**: Works on all screen sizes
- **Keyboard accessible**: Can be opened with Enter/Space keys

## 📦 Usage

### Basic Implementation

```typescript
import { WeatherWidgetCompact } from 'weather-widget';

function MyApp() {
  return (
    <WeatherWidgetCompact
      googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY"
      units="imperial"
      theme="light"
    />
  );
}
```

### With All Options

```typescript
<WeatherWidgetCompact
  googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY"
  
  // Location
  defaultLocation={{
    lat: 40.7128,
    lng: -74.0060,
    name: 'New York, NY'
  }}
  
  // Display Options
  showLocationName={true}        // Show location name above widget
  units="imperial"               // or "metric"
  theme="auto"                   // "light", "dark", or "auto"
  
  // Modal Forecast Options
  showHourlyForecast={true}
  showDailyForecast={true}
  showAlerts={true}              // Show alerts in modal & alert badge
  hourlyForecastHours={48}       // 1-240
  dailyForecastDays={10}         // 1-10
  
  // Refresh
  refreshInterval={15}           // Auto-refresh every 15 minutes
  
  // Custom Styling
  customStyles={{
    maxWidth: '280px',
    margin: '20px'
  }}
/>
```

## 🎨 Props

### WeatherWidgetCompactProps

All props from `WeatherWidgetConfig` plus:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `showLocationName` | `boolean` | `true` | Show location name above the widget |

## 💡 Use Cases

### Sidebar Widget

```typescript
<aside className="sidebar">
  <h3>Current Weather</h3>
  <WeatherWidgetCompact
    googleMapsApiKey={apiKey}
    showLocationName={false}
    customStyles={{ width: '100%' }}
  />
</aside>
```

### Dashboard Card

```typescript
<div className="dashboard-grid">
  <WeatherWidgetCompact
    googleMapsApiKey={apiKey}
    units="metric"
    theme="dark"
  />
  {/* Other dashboard cards */}
</div>
```

### Multiple Locations

```typescript
<div className="weather-grid">
  <WeatherWidgetCompact
    googleMapsApiKey={apiKey}
    defaultLocation={{ lat: 40.7128, lng: -74.0060, name: 'New York' }}
  />
  <WeatherWidgetCompact
    googleMapsApiKey={apiKey}
    defaultLocation={{ lat: 34.0522, lng: -118.2437, name: 'Los Angeles' }}
  />
  <WeatherWidgetCompact
    googleMapsApiKey={apiKey}
    defaultLocation={{ lat: 41.8781, lng: -87.6298, name: 'Chicago' }}
  />
</div>
```

## 🎯 Compact vs Full Widget

### Use Compact When:
- ✅ Limited space (sidebars, toolbars, dashboards)
- ✅ Want minimal UI with click-to-expand
- ✅ Don't need location search in primary view
- ✅ Showing multiple locations
- ✅ Embedding in existing interfaces

### Use Full When:
- ✅ Main weather page
- ✅ Need prominent location search
- ✅ Want all data visible without clicking
- ✅ Plenty of space available

## 🎨 Customization

### Custom Styling

```typescript
<WeatherWidgetCompact
  googleMapsApiKey={apiKey}
  customStyles={{
    maxWidth: '300px',
    backgroundColor: '#f0f0f0',
    border: '2px solid #ddd',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  }}
/>
```

### CSS Variables

The compact widget inherits CSS variables from the main widget:

```css
.weather-widget-compact {
  --primary-color: #your-brand-color;
  --background-color: #ffffff;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
}
```

### Customize Alert Badge

The alert badge uses gradient backgrounds by default, but you can customize:

```css
/* Custom alert badge colors */
.alert-badge-extreme {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
}

.alert-badge-severe {
  background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%);
}

/* Disable pulse animation */
.alert-badge {
  animation: none;
}
```

## 🚨 Weather Alert Badge

### Visual Indicators

The compact widget displays a visual alert badge in the top-right corner when weather alerts are active:

#### Alert Badge Colors

- 🔴 **Extreme** (Red gradient): Life-threatening conditions
- 🟠 **Severe** (Orange gradient): Dangerous weather
- 🟡 **Moderate** (Amber gradient): Potentially dangerous
- 🟢 **Minor** (Yellow gradient): Be aware
- ⚪ **Unknown** (Gray gradient): Unknown severity

#### Badge Features

- Shows alert count (e.g., "⚠️ 2" for 2 active alerts)
- Color-coded by highest severity
- Subtle pulse animation to draw attention
- Tooltip on hover showing alert count
- Automatically hidden when no alerts exist

### Testing Alerts

To test the alert badge feature, use locations with active weather alerts:

```typescript
// Example: Location with active alerts
<WeatherWidgetCompact
  googleMapsApiKey={apiKey}
  defaultLocation={{
    lat: 34.0522,
    lng: -118.2437,
    name: 'Los Angeles, CA'  // Often has weather alerts
  }}
  showAlerts={true}
/>
```

Check active alerts at: https://www.weather.gov/

## 🔧 Modal Behavior

### How It Works

1. **Notice alert badge** → See if weather alerts are active
2. **Click widget** → Opens modal
3. **View full alerts** → See complete alert details in modal
4. **Click backdrop** → Closes modal
5. **Press Escape** → Closes modal (if you add keydown handler)
6. **Refresh button** → Updates weather data
7. **Close button (✕)** → Closes modal

### Modal Features

- ✅ Full current weather display
- ✅ Weather alerts with full descriptions
- ✅ Hourly forecast (configurable)
- ✅ Daily forecast (configurable)
- ✅ Refresh button
- ✅ Smooth animations
- ✅ Mobile-optimized (slides up from bottom)
- ✅ Scrollable content

## 📱 Responsive Design

### Desktop
- Compact widget: ~320px width
- Modal: Centered overlay

### Mobile
- Compact widget: Full width
- Modal: Slides up from bottom (95vh height)

## ♿ Accessibility

- ✅ Keyboard navigable (Tab, Enter, Space)
- ✅ Focus indicators
- ✅ ARIA labels
- ✅ Semantic HTML
- ✅ Screen reader friendly

## 🔍 Comparison

```typescript
// FULL WIDGET - All features visible
<WeatherWidget
  googleMapsApiKey={apiKey}
  // Shows: Location search, current weather, hourly, daily all at once
/>

// COMPACT WIDGET - Click to expand
<WeatherWidgetCompact
  googleMapsApiKey={apiKey}
  // Shows: Current weather only
  // Click → Modal with full forecast
/>
```

## 🎬 Example Implementation

```typescript
import React from 'react';
import { WeatherWidgetCompact } from 'weather-widget';

export function Dashboard() {
  return (
    <div className="dashboard">
      <main className="dashboard-main">
        {/* Your main content */}
      </main>
      
      <aside className="dashboard-sidebar">
        <h3>Local Weather</h3>
        <WeatherWidgetCompact
          googleMapsApiKey={process.env.GOOGLE_MAPS_API_KEY}
          units="imperial"
          theme="light"
          showLocationName={true}
          refreshInterval={15}
        />
        
        {/* Other sidebar widgets */}
      </aside>
    </div>
  );
}
```

## 🎨 Styling Example

```css
/* Container for compact widget */
.weather-sidebar {
  padding: 20px;
  background: #f9fafb;
}

/* Custom styling for compact widget */
.weather-sidebar .weather-widget-compact {
  margin: 0 auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.weather-sidebar .weather-widget-compact:hover {
  transform: scale(1.02);
}
```

## 🚀 Live Demo

Switch between **Full Widget** and **Compact Widget** modes in the example app:

```bash
npm run dev
```

Then click the "Compact Widget" button to see it in action!

---

## 📚 Related Docs

- [Main README](README.md)
- [API Documentation](API_DOCUMENTATION.md)
- [Setup Guide](SETUP.md)
- [Quick Start](QUICK_START.md)

---

**Perfect for sidebars, dashboards, and minimal interfaces!** 🎯

