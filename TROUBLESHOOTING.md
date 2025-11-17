# Troubleshooting Guide

## 🔴 Common Issues and Solutions

### Issue 1: "Forbidden" Error (403) with API Key

**Symptoms:**
- Console shows 403 Forbidden errors
- Weather data not loading
- Location search not working

**Root Causes & Solutions:**

#### ✅ Solution 1: Enable All Required APIs

Go to [Google Cloud Console → APIs & Services → Library](https://console.cloud.google.com/apis/library)

Enable **ALL 4 APIs**:

1. ✨ **Weather API** ← Most commonly forgotten!
   ```
   Search: "Weather API"
   Click: Enable
   ```

2. **Maps JavaScript API**
   ```
   Search: "Maps JavaScript API"
   Click: Enable (if not already enabled)
   ```

3. **Places API**
   ```
   Search: "Places API"
   Click: Enable (if not already enabled)
   ```

4. **Geocoding API**
   ```
   Search: "Geocoding API"
   Click: Enable (if not already enabled)
   ```

**⚠️ Important**: Wait 2-5 minutes after enabling APIs for changes to propagate!

---

#### ✅ Solution 2: Enable Billing (Required for Weather API!)

**Weather API requires billing to be enabled**, even if you stay within the free $200 monthly credit.

1. Go to [Google Cloud Console → Billing](https://console.cloud.google.com/billing)
2. Click "Link a Billing Account"
3. Add a payment method
4. Link to your project

**Don't worry**: 
- You get $200 free credit per month
- You won't be charged unless you exceed it
- Set up billing alerts to monitor usage

---

#### ✅ Solution 3: Remove or Update API Key Restrictions (Temporarily)

**For Testing** - Remove restrictions temporarily:

1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your API key
3. Under "API restrictions":
   - Select "Don't restrict key" (temporary for testing)
   - Click Save
4. Wait 2-3 minutes
5. Try the widget again

**If it works now**, add back restrictions properly:

**Application restrictions:**
```
HTTP referrers (web sites)
```

Add your domains:
```
http://localhost:5173/*
http://localhost:*/*
https://yourdomain.com/*
```

**API restrictions:**
```
Restrict key to these APIs:
✓ Weather API
✓ Maps JavaScript API
✓ Places API
✓ Geocoding API
```

---

### Issue 2: Unable to Select Location / Clicks Not Working

**Symptoms:**
- Location search shows suggestions but won't select when clicked
- Dropdown closes immediately when trying to click
- Clicking location doesn't work
- Current location button (📍) fails

**Solutions:**

#### ✅ Fix: Event Handler Issue (Fixed in v1.0.1+)

If you're using an older version, the click event handler may be conflicting. The fix has been applied in the latest version.

**To verify you have the fix:**
- Check `src/components/LocationSearch.tsx` line 63
- Should use `'click'` not `'mousedown'` in addEventListener

**If needed, update manually:**
1. Pull the latest code
2. Or restart dev server: `npm run dev`

---

#### ✅ Check Browser Console

Open Developer Tools (F12) and check for errors:

**Common Errors & Fixes:**

1. **"Google is not defined"**
   - Solution: Maps JavaScript API not loaded
   - Check: API key is correct in .env
   - Check: No typos in `VITE_GOOGLE_MAPS_API_KEY`

2. **"This API project is not authorized to use this API"**
   - Solution: Enable Maps JavaScript API
   - Go to: Google Cloud Console → APIs → Enable Maps JavaScript API

3. **"RefererNotAllowedMapError"**
   - Solution: Update HTTP referrer restrictions
   - Add: `http://localhost:5173/*` to allowed referrers

4. **"ApiNotActivatedMapError"**
   - Solution: Enable the specific API mentioned
   - Check: All 4 APIs are enabled

---

#### ✅ Check Browser Permissions

The widget needs location permissions:

1. Click the 🔒 or ℹ️ icon in browser address bar
2. Check "Location" permission
3. Set to "Allow"
4. Refresh the page

---

#### ✅ Verify API Key is Loaded

1. Open browser console (F12)
2. Type: `console.log(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)`
3. You should see your API key

**If you see `undefined`:**
- Check `.env` file exists in project root
- Check variable name: `VITE_GOOGLE_MAPS_API_KEY` (exact spelling)
- Restart dev server: Stop (Ctrl+C) and run `npm run dev` again

---

## 🔍 Step-by-Step Debugging

### Step 1: Verify Environment Variable

```bash
# In project root, check .env exists
cat .env

# Should show:
# VITE_GOOGLE_MAPS_API_KEY=AIzaSyC...your-key
```

If file doesn't exist:
```bash
cp .env.example .env
# Edit .env and add your API key
```

---

### Step 2: Verify API Key in Browser

1. Start dev server: `npm run dev`
2. Open browser: `http://localhost:5173`
3. Open Console (F12)
4. Type: `import.meta.env.VITE_GOOGLE_MAPS_API_KEY`
5. Should show your API key (not undefined)

---

### Step 3: Check All APIs Are Enabled

Go to [Google Cloud Console → APIs & Services → Dashboard](https://console.cloud.google.com/apis/dashboard)

You should see:
- ✅ Weather API - Enabled
- ✅ Maps JavaScript API - Enabled
- ✅ Places API - Enabled
- ✅ Geocoding API - Enabled

If any are missing, click "Enable APIs and Services" and enable them.

---

### Step 4: Verify Billing is Enabled

1. Go to [Billing Overview](https://console.cloud.google.com/billing)
2. Should show "Billing enabled" for your project
3. If not, click "Link a billing account"

---

### Step 5: Check API Key Restrictions

1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click your API key
3. Check restrictions:

**For Development:**
```
Application restrictions: None (or HTTP referrers)
If HTTP referrers:
  http://localhost:*/*
  http://localhost:5173/*

API restrictions: 
  ✓ Don't restrict key (for testing)
  OR
  ✓ Weather API
  ✓ Maps JavaScript API
  ✓ Places API
  ✓ Geocoding API
```

---

### Step 6: Test with Network Tab

1. Open Developer Tools → Network tab
2. Filter: "googleapis"
3. Try searching for a location
4. Check responses:

**200 OK** ✅ - Working correctly
**403 Forbidden** ❌ - See solutions above
**401 Unauthorized** ❌ - Invalid API key
**429 Too Many Requests** ❌ - Rate limit exceeded

---

## 🛠️ Quick Fixes Checklist

Run through this checklist:

```bash
# 1. Check .env file exists and has correct variable name
cat .env | grep VITE_GOOGLE_MAPS_API_KEY

# 2. Restart dev server (important!)
# Press Ctrl+C to stop, then:
npm run dev

# 3. Clear browser cache
# Chrome: Ctrl+Shift+Delete → Clear cached images and files

# 4. Try incognito/private window
# Chrome: Ctrl+Shift+N
# Firefox: Ctrl+Shift+P
```

**Then verify in Google Cloud Console:**
- [ ] All 4 APIs enabled
- [ ] Billing enabled
- [ ] API key restrictions allow your domain
- [ ] Waited 2-5 minutes after making changes

---

## 🔧 Test API Key Manually

Test if your API key works:

### Test Weather API:
```bash
# Replace YOUR_API_KEY with your actual key
curl "https://weather.googleapis.com/v1/currentConditions:lookup?location.latitude=40.7128&location.longitude=-74.0060&key=YOUR_API_KEY"
```

**Expected:** JSON response with weather data  
**If 403:** Weather API not enabled or billing not enabled  
**If 401:** Invalid API key

### Test Places API:
```bash
curl "https://maps.googleapis.com/maps/api/place/autocomplete/json?input=New%20York&key=YOUR_API_KEY"
```

**Expected:** JSON response with place predictions  
**If 403:** Places API not enabled

---

## 📞 Still Having Issues?

### Check These Files:

1. **Check .env file:**
   ```bash
   cat .env
   ```
   Should have: `VITE_GOOGLE_MAPS_API_KEY=your_actual_key`

2. **Check App.tsx is using env variable:**
   ```bash
   grep "import.meta.env.VITE_GOOGLE_MAPS_API_KEY" src/example/App.tsx
   ```
   Should find a match

3. **Check Google Cloud Console project:**
   - Make sure you're looking at the correct project
   - Project selector is in top-left corner

---

## 🎯 Most Common Solution

**90% of issues are solved by:**

1. **Enabling Weather API** (most forgotten)
2. **Enabling Billing** (required for Weather API)
3. **Waiting 2-5 minutes** after enabling APIs
4. **Restarting the dev server**

---

## 💡 Pro Tips

### Create a Fresh API Key

If problems persist:

1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click "+ CREATE CREDENTIALS" → API Key
3. Copy the new key
4. Update your `.env` file
5. Restart dev server
6. Try again

### Use Unrestricted Key for Testing

Create a separate unrestricted key just for local development:

1. Create new API key
2. Name it: "Development - Unrestricted"
3. Set "API restrictions" to "Don't restrict key"
4. Use this key locally
5. Create a separate restricted key for production

---

## 📋 Google Cloud Console Quick Links

- [API Dashboard](https://console.cloud.google.com/apis/dashboard)
- [Enable APIs](https://console.cloud.google.com/apis/library)
- [Credentials](https://console.cloud.google.com/apis/credentials)
- [Billing](https://console.cloud.google.com/billing)
- [Quotas](https://console.cloud.google.com/apis/dashboard)
- [Usage](https://console.cloud.google.com/apis/api/weather.googleapis.com/metrics)

---

## 🆘 Emergency Debug Mode

If nothing works, try this minimal test:

Create a file `test.html` in your project root:

```html
<!DOCTYPE html>
<html>
<head>
  <title>API Key Test</title>
</head>
<body>
  <h1>Testing Google APIs</h1>
  <div id="result"></div>
  
  <script>
    const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your key
    
    // Test Weather API
    fetch(`https://weather.googleapis.com/v1/currentConditions:lookup?location.latitude=40.7128&location.longitude=-74.0060&key=${API_KEY}`)
      .then(r => r.json())
      .then(data => {
        console.log('Weather API:', data);
        document.getElementById('result').innerHTML += '<p>✅ Weather API works!</p>';
      })
      .catch(e => {
        console.error('Weather API error:', e);
        document.getElementById('result').innerHTML += '<p>❌ Weather API failed</p>';
      });
    
    // Test Maps API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places`;
    script.onload = () => {
      document.getElementById('result').innerHTML += '<p>✅ Maps API works!</p>';
    };
    script.onerror = () => {
      document.getElementById('result').innerHTML += '<p>❌ Maps API failed</p>';
    };
    document.head.appendChild(script);
  </script>
</body>
</html>
```

Open this in your browser and check the console.

---

## ✅ When Everything Works

You should see:
- ✅ Location search shows suggestions as you type
- ✅ Current location button (📍) works
- ✅ Weather data displays after selecting location
- ✅ No errors in browser console
- ✅ No 403 errors in Network tab

---

Need more help? Check:
- [Google Weather API Docs](https://developers.google.com/maps/documentation/weather)
- [Google Maps Platform Support](https://developers.google.com/maps/support)
- [Project README](README.md)
- [Setup Guide](SETUP.md)

