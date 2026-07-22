import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Compass, Sun, Moon, RefreshCw, AlertCircle, Sparkles, Check } from 'lucide-react';
import { LocationData, UnitPreferences } from '../types';
import { searchLocations, POPULAR_CITIES, reverseGeocode } from '../services/weatherApi';

interface HeaderProps {
  currentLocation: LocationData;
  onSelectLocation: (loc: LocationData) => void;
  unitPreferences: UnitPreferences;
  onUpdateUnits: (units: UnitPreferences) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isFallback: boolean;
  onRefresh: () => void;
  loading: boolean;
  onOpenAiChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  unitPreferences,
  onUpdateUnits,
  darkMode,
  onToggleDarkMode,
  isFallback,
  onRefresh,
  loading,
  onOpenAiChat,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Debounced Open-Meteo Geocoding search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchLocations(query);
      setResults(res);
      setIsSearching(false);
      setShowDropdown(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          onSelectLocation(loc);
        } catch (err) {
          console.error("Geo error", err);
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        console.warn("Geolocation denied/failed:", err);
        setGeoLoading(false);
        alert("Could not access your location. Please search for a city manually.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleSelect = (loc: LocationData) => {
    onSelectLocation(loc);
    setQuery('');
    setShowDropdown(false);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-900/80 dark:bg-slate-950/80 border-b border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Brand & Title */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-bold">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold bg-gradient-to-r from-slate-100 via-sky-200 to-sky-400 bg-clip-text text-transparent leading-none">
              Zenith Weather
            </h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase mt-0.5">
              AI Intelligence Platform
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-md mx-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search city, region, or country..."
              className="w-full pl-10 pr-10 py-2 text-sm bg-slate-800/60 dark:bg-slate-900/80 border border-slate-700/60 focus:border-sky-500 rounded-full text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
            />
            {isSearching ? (
              <RefreshCw className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400 animate-spin" />
            ) : query ? (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs px-1.5 py-0.5 rounded-full bg-slate-700/50"
              >
                ✕
              </button>
            ) : null}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
              {results.length > 0 ? (
                <div className="p-1.5">
                  <div className="text-[11px] font-semibold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    Search Results
                  </div>
                  {results.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => handleSelect(loc)}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-sky-500/10 text-slate-200 hover:text-sky-300 flex items-center justify-between group transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                        <div>
                          <div className="text-sm font-medium leading-snug group-hover:text-sky-300">
                            {loc.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                          </div>
                        </div>
                      </div>
                      {loc.country_code && (
                        <span className="text-xs text-slate-400 font-mono bg-slate-800/80 px-2 py-0.5 rounded">
                          {loc.country_code}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : query.trim().length >= 2 && !isSearching ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No cities found for "{query}". Try a different spelling.
                </div>
              ) : (
                <div className="p-2">
                  <div className="text-[11px] font-semibold text-slate-400 px-3 py-1.5 uppercase tracking-wider">
                    Popular Destinations
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {POPULAR_CITIES.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => handleSelect(loc)}
                        className="text-left px-3 py-2 rounded-xl hover:bg-sky-500/10 text-slate-300 hover:text-sky-300 text-xs flex items-center gap-2 transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium truncate">{loc.name}</span>
                        <span className="text-[10px] text-slate-400 ml-auto">{loc.country_code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions & Utilities */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Current Location Detect Button */}
          <button
            onClick={handleDetectLocation}
            disabled={geoLoading}
            title="Use current geolocation"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-sky-300 border border-slate-700/60 transition-colors relative"
          >
            <MapPin className={`w-4 h-4 ${geoLoading ? 'animate-bounce text-sky-400' : ''}`} />
          </button>

          {/* Unit Switcher */}
          <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => onUpdateUnits({ ...unitPreferences, temp: 'C' })}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                unitPreferences.temp === 'C'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onUpdateUnits({ ...unitPreferences, temp: 'F' })}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                unitPreferences.temp === 'F'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          {/* AI Assistant Chat Trigger */}
          <button
            onClick={onOpenAiChat}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-all hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden md:inline">Ask AI</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-slate-100 border border-slate-700/60 transition-colors"
            title="Refresh weather data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-400' : ''}`} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-amber-400 border border-slate-700/60 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-300" />}
          </button>
        </div>
      </div>

      {/* Fallback status bar if offline/cached */}
      {isFallback && (
        <div className="bg-amber-500/10 border-t border-amber-500/20 px-4 py-1 text-center text-xs text-amber-300 flex items-center justify-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Currently displaying cached weather data. Click refresh once internet is reconnected.</span>
        </div>
      )}
    </header>
  );
};
