# Getting Started with Weather Widget

Get your weather widget up and running in 5-10 minutes!

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- Google Maps Platform API key

## 🚀 Quick Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Get Your Google Maps Platform API Key

#### Create API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **+ CREATE CREDENTIALS** → **API Key**
5. Copy your API key

#### Enable Required APIs

Go to **APIs & Services** → **Library** and enable all 4 APIs:

1. ✨ **Weather API** (most important!)
2. **Maps JavaScript API**
3. **Places API**
4. **Geocoding API**

#### Enable Billing (Required!)

⚠️ **Important**: Weather API requires billing to be enabled, even if you stay within the free $200 monthly credit.

1. Go to [Billing](https://console.cloud.google.com/billing)
2. Click **Link a Billing Account**
3. Add a payment method
4. Link to your project

**Don't worry**: You get $200 free credit per month, which is plenty for most use cases.

### 3. Configure Your API Key

#### Option A: Environment Variables (Recommended)

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your API key
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

**Never commit `.env` to Git!** (It's already in `.gitignore`)

#### Option B: Direct Configuration (Development Only)

Edit `src/example/App.tsx` and replace the placeholder:

```typescript
const WEATHER_CONFIG = {
  googleMapsApiKey: 'YOUR_GOOGLE_MAPS_API_KEY',
  // ... other config
};
```

### 4. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173` 🎉

### 5. Test the Widget

1. Open the app in your browser
2. Try the location search feature
3. Click the 📍 button to use your current location
4. Switch between Full Widget and Compact Widget modes
5. Test responsive design on different screen sizes

---

## 🎯 Basic Usage Examples

### Full Widget

```typescript
import { WeatherWidget } from './components/weather/widget';

function App() {
  return (
    <WeatherWidget
      googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      units="imperial"
      theme="auto"
      showAlerts={true}
      showHourlyForecast={true}
      showDailyForecast={true}
    />
  );
}
```

### Compact Widget

Perfect for sidebars and dashboards:

```typescript
import { WeatherWidgetCompact } from './components/weather/widget-compact';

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

---

## ⚙️ Configuration Options

### Full Configuration Example

```typescript
<WeatherWidget
  // Required
  googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY"
  
  // Optional - Location
  defaultLocation={{
    lat: 40.7128,
    lng: -74.0060,
    name: 'New York, NY'
  }}
  
  // Optional - Units
  units="imperial"              // or "metric"
  
  // Optional - Display
  showHourlyForecast={true}
  showDailyForecast={true}
  showAlerts={true}
  hourlyForecastHours={48}      // 1-240
  dailyForecastDays={10}        // 1-10
  
  // Optional - Auto-refresh
  refreshInterval={15}          // minutes
  
  // Optional - Theme
  theme="auto"                  // "light", "dark", or "auto"
  
  // Optional - Custom Styling
  customStyles={{
    maxWidth: '600px',
    margin: '0 auto'
  }}
/>
```

### Common Customizations

#### Change Units

```typescript
units="metric"  // Celsius, km/h
// or
units="imperial"  // Fahrenheit, mph
```

#### Set Default Location

```typescript
defaultLocation={{
  lat: 34.0522,
  lng: -118.2437,
  name: 'Los Angeles, CA'
}}
```

#### Control Forecasts

```typescript
showHourlyForecast={true}
showDailyForecast={true}
showAlerts={true}
hourlyForecastHours={48}  // Show 48 hours
dailyForecastDays={10}    // Show 10 days
```

#### Auto-Refresh

```typescript
refreshInterval={15}  // Refresh every 15 minutes
```

---

## 🔒 Security Best Practices

### 1. Protect Your API Key

**DO:**
- ✅ Use environment variables
- ✅ Keep `.env` in `.gitignore`
- ✅ Restrict API key to specific domains
- ✅ Set up billing alerts in Google Cloud Console

**DON'T:**
- ❌ Commit `.env` to Git
- ❌ Share your API key publicly
- ❌ Use the same key across multiple projects
- ❌ Leave API key unrestricted in production

### 2. Restrict Your API Key (Production)

In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials):

**Application restrictions:**
```
HTTP referrers:
  https://yourdomain.com/*
  https://www.yourdomain.com/*
```

**API restrictions:**
```
Restrict key to these APIs:
  ✓ Weather API
  ✓ Maps JavaScript API
  ✓ Places API
  ✓ Geocoding API
```

### 3. Monitor Usage

- Set up billing alerts in Google Cloud Console
- Monitor API usage regularly
- Consider implementing rate limiting

---

## 🐛 Troubleshooting

### Location Search Not Working

**Solution:**
- Verify Google Maps API key is correct
- Ensure all 4 APIs are enabled (Weather, Maps, Places, Geocoding)
- Check browser console for errors
- Verify API key restrictions aren't blocking requests

### Weather Data Not Loading

**Solution:**
- Verify Weather API is enabled
- Ensure billing is enabled (required!)
- Check if you exceeded quota limits
- Look for 403 or 429 errors in Network tab
- Wait 2-5 minutes after enabling APIs

### "Forbidden" (403) Error

**Most common issue!**

**Solution:**
1. Enable Weather API in Google Cloud Console
2. Enable billing (required for Weather API)
3. Wait 2-5 minutes for changes to propagate
4. Restart development server
5. Clear browser cache

### Environment Variable Not Working

**Solution:**
1. Verify `.env` file exists in project root
2. Check variable name: `VITE_GOOGLE_MAPS_API_KEY` (exact spelling)
3. Restart dev server (stop with Ctrl+C, then `npm run dev`)
4. Clear Vite cache: `rm -rf node_modules/.vite`

### Build Errors

```bash
# Clear everything and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
rm -rf dist
npm run build
```

---

## 🏗️ Build for Production

```bash
# Build the project
npm run build

# Output will be in dist/ directory
```

### Deploy to Production

**Environment Variables:**

Set `VITE_GOOGLE_MAPS_API_KEY` in your hosting platform:

**Vercel:**
- Dashboard → Settings → Environment Variables

**Netlify:**
- Site Settings → Environment Variables

**Other Platforms:**
- Check your hosting provider's documentation

---

## 🎨 Customization

### Change Colors

Edit `src/styles/WeatherWidget.css`:

```css
.weather-widget {
  --primary-color: #your-color;
  --secondary-color: #your-color;
  --background-color: #your-color;
  --text-primary: #your-color;
  --text-secondary: #your-color;
}
```

### Custom Fonts

```css
.weather-widget {
  font-family: 'Your Font', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

---

## 📊 Widget Comparison

### Full Widget
- ✅ Location search bar
- ✅ All forecasts visible inline
- ✅ Best for main weather pages
- ✅ More screen space required

### Compact Widget  
- ✅ Minimal footprint
- ✅ Alert badge indicator
- ✅ Click to open modal
- ✅ Best for sidebars/dashboards
- ✅ Multiple locations support

---

## 🆘 Need More Help?

- **Full Documentation**: [README.md](README.md)
- **Troubleshooting Guide**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- **API Reference**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Compact Widget Guide**: [COMPACT_WIDGET_GUIDE.md](COMPACT_WIDGET_GUIDE.md)

---

## ✅ Pre-Launch Checklist

Before deploying to production:

- [ ] API key is secured in environment variables
- [ ] All 4 Google Cloud APIs are enabled
- [ ] Billing is enabled in Google Cloud
- [ ] API key has proper restrictions set
- [ ] Widget displays correctly on all devices
- [ ] Error handling works properly
- [ ] Loading states display correctly
- [ ] Auto-refresh interval is reasonable (15+ minutes)
- [ ] Billing alerts are configured
- [ ] Browser compatibility verified

---

Happy coding! 🎉

For questions or issues, check the [TROUBLESHOOTING.md](TROUBLESHOOTING.md) guide.

