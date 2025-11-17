/**
 * Location Search Component with Google Maps Autocomplete
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { LocationService } from '../../services/location-service';
import { Location } from '../../types/weather.types';

interface LocationSearchProps {
  locationService: LocationService;
  onLocationSelect: (location: Location) => void;
  onUseCurrentLocation: () => void;
  className?: string;
}

// Parse coordinate input (lat, lng) or (lat lng) - supports comma or space separator
// Supports standard decimal: 34.0522, -118.2437 OR 34.0522 -118.2437
// Supports scientific notation: 3.224361696392278e+001, -8.251665812437378e+001
// Supports degree symbols and cardinal directions: 40.7128° N, 74.0060° W
const parseCoordinates = (input: string): { lat: number; lng: number } | null => {
  // Remove extra whitespace
  let cleaned = input.trim();

  // Check for degree symbols and cardinal directions (e.g., "40.7128° N, 74.0060° W")
  const degreeRegex = /^(\d+\.?\d*(?:[eE][+-]?\d+)?)°?\s*([NS])?\s*[,\s]\s*(\d+\.?\d*(?:[eE][+-]?\d+)?)°?\s*([EW])?$/i;
  const degreeMatch = cleaned.match(degreeRegex);

  if (degreeMatch) {
    let lat = parseFloat(degreeMatch[1]);
    let lng = parseFloat(degreeMatch[3]);
    const latDir = degreeMatch[2]?.toUpperCase();
    const lngDir = degreeMatch[4]?.toUpperCase();

    // Apply cardinal direction signs
    if (latDir === 'S') lat = -lat;
    if (lngDir === 'W') lng = -lng;

    // Validate coordinate ranges
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // Standard format: Match patterns with scientific notation support
  // Matches: 34.0522, -118.2437 OR 34.0522 -118.2437 OR 3.224e+001, -8.251e+001
  // Separator can be comma with optional spaces, or just space(s)
  const coordRegex = /^(-?\d+\.?\d*(?:[eE][+-]?\d+)?)\s*[,\s]\s*(-?\d+\.?\d*(?:[eE][+-]?\d+)?)$/;
  const match = cleaned.match(coordRegex);

  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);

    // Validate coordinate ranges and that they're valid numbers
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  return null;
};

export const LocationSearch: React.FC<LocationSearchProps> = ({
  locationService,
  onLocationSelect,
  onUseCurrentLocation,
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const isSelectingLocation = useRef(false);

  // Fetch predictions when query changes
  useEffect(() => {
    // Don't fetch predictions if we're programmatically setting the query after selection
    if (isSelectingLocation.current) {
      isSelectingLocation.current = false;
      return;
    }

    if (query.length < 2) {
      setPredictions([]);
      setSelectedIndex(-1);
      return;
    }

    // Reset selected index when predictions change
    setSelectedIndex(-1);

    // Check if input looks like coordinates - show coordinate suggestion
    const coords = parseCoordinates(query);
    if (coords) {
      // Create a fake "prediction" for coordinates
      const coordPrediction = {
        place_id: 'coordinates',
        description: `📍 Use coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        structured_formatting: {
          main_text: `Coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
          main_text_matched_substrings: [],
          secondary_text: 'Press Enter to search at this location'
        },
        terms: [],
        types: [],
        matched_substrings: []
      } as google.maps.places.AutocompletePrediction;

      setPredictions([coordPrediction]);
      setShowSuggestions(true);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await locationService.getAutocompletePredictions(query);
        setPredictions(results);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Failed to get predictions:', error);
        setPredictions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, locationService]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    // Use 'click' instead of 'mousedown' to allow onClick handlers to fire first
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handlePredictionSelect = useCallback(async (prediction: google.maps.places.AutocompletePrediction) => {
    try {
      // Check if this is a coordinate "prediction"
      if (prediction.place_id === 'coordinates') {
        // Parse the coordinates from the current query
        const coords = parseCoordinates(query);
        if (coords) {
          // Reverse geocode to get location name and country info
          try {
            const result = await locationService.reverseGeocode({ lat: coords.lat, lng: coords.lng });
            // Use the full location object from reverse geocode (includes country, city, state)
            onLocationSelect(result.location);
            isSelectingLocation.current = true;
            setQuery(result.formattedAddress);
          } catch (error) {
            console.error('Failed to reverse geocode:', error);
            // Still allow the coordinates with fallback name
            onLocationSelect({
              lat: coords.lat,
              lng: coords.lng,
              name: `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
            });
            isSelectingLocation.current = true;
            setQuery(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
          }
        }
        setShowSuggestions(false);
        setSelectedIndex(-1);
        return;
      }

      // Normal place prediction
      const results = await locationService.searchLocations(prediction.description);
      if (results.length > 0) {
        onLocationSelect(results[0].location);
        isSelectingLocation.current = true;
        setQuery(results[0].formattedAddress);
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    } catch (error) {
      console.error('Failed to select location:', error);
    }
  }, [locationService, onLocationSelect, query]);

  const handleKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Arrow key navigation
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (predictions.length > 0) {
        setSelectedIndex(prev => (prev < predictions.length - 1 ? prev + 1 : prev));
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
      return;
    }

    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedIndex(-1);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();

      // If a suggestion is selected with arrow keys, use that
      if (selectedIndex >= 0 && predictions[selectedIndex]) {
        handlePredictionSelect(predictions[selectedIndex]);
        setSelectedIndex(-1);
        return;
      }

      // Try to parse as coordinates first
      const coords = parseCoordinates(query);
      if (coords) {
        try {
          // Reverse geocode to get location name and country info
          const result = await locationService.reverseGeocode({ lat: coords.lat, lng: coords.lng });
          // Use the full location object from reverse geocode (includes country, city, state)
          onLocationSelect(result.location);
          isSelectingLocation.current = true;
          setQuery(result.formattedAddress);
          setShowSuggestions(false);
          setSelectedIndex(-1);
        } catch (error) {
          console.error('Failed to reverse geocode:', error);
          // Still allow the coordinates with fallback name
          onLocationSelect({
            lat: coords.lat,
            lng: coords.lng,
            name: `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
          });
          isSelectingLocation.current = true;
          setQuery(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
          setShowSuggestions(false);
          setSelectedIndex(-1);
        }
        return;
      }

      // If not coordinates, try first prediction
      if (predictions.length > 0) {
        handlePredictionSelect(predictions[0]);
        setSelectedIndex(-1);
      }
    }
  }, [query, predictions, selectedIndex, locationService, onLocationSelect, handlePredictionSelect]);

  const handleCurrentLocation = useCallback(() => {
    onUseCurrentLocation();
    isSelectingLocation.current = true;
    setQuery('Current Location');
    setShowSuggestions(false);
    setSelectedIndex(-1);
  }, [onUseCurrentLocation]);

  return (
    <div className={`weather-location-search ${className}`}>
      <div className="search-container">
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search city, zip, or lat,lng..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => predictions.length > 0 && setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
        />
        <button
          className="current-location-btn"
          onClick={handleCurrentLocation}
          title="Use current location"
        >
          📍
        </button>
      </div>

      {showSuggestions && predictions.length > 0 && (
        <div ref={suggestionsRef} className="suggestions-dropdown">
          {predictions.map((prediction, index) => (
            <div
              key={prediction.place_id}
              className={`suggestion-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handlePredictionSelect(prediction);
              }}
              style={{ cursor: 'pointer' }}
            >
              <span className="suggestion-icon">📍</span>
              <div className="suggestion-text">
                <div className="suggestion-main">{prediction.structured_formatting.main_text}</div>
                <div className="suggestion-secondary">{prediction.structured_formatting.secondary_text}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

