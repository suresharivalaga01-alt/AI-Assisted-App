import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { WeatherHero } from './components/WeatherHero';
import { AiInsightsCard } from './components/AiInsightsCard';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { WeatherCharts } from './components/WeatherCharts';
import { WeatherMap } from './components/WeatherMap';
import { QuickPresets } from './components/QuickPresets';
import { AiAssistantModal } from './components/AiAssistantModal';
import { WeatherHeroSkeleton } from './components/SkeletonLoaders';
import { LocationData, FullWeatherData, UnitPreferences } from './types';
import { fetchWeatherData, POPULAR_CITIES } from './services/weatherApi';
import { Compass, Sparkles, ShieldCheck, HeartHandshake, AlertCircle } from 'lucide-react';

export default function App() {
  // Saved location or default to New York
  const [location, setLocation] = useState<LocationData>(() => {
    try {
      const saved = localStorage.getItem('last_location');
      return saved ? JSON.parse(saved) : POPULAR_CITIES[0];
    } catch {
      return POPULAR_CITIES[0];
    }
  });

  const [unitPreferences, setUnitPreferences] = useState<UnitPreferences>(() => {
    try {
      const saved = localStorage.getItem('unit_prefs');
      return saved ? JSON.parse(saved) : { temp: 'C', wind: 'kmh', precip: 'mm' };
    } catch {
      return { temp: 'C', wind: 'kmh', precip: 'mm' };
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [weather, setWeather] = useState<FullWeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Update units
  const handleUpdateUnits = (units: UnitPreferences) => {
    setUnitPreferences(units);
    localStorage.setItem('unit_prefs', JSON.stringify(units));
  };

  // Load weather data
  const loadWeather = useCallback(async (loc: LocationData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(loc);
      setWeather(data);
    } catch (err: any) {
      console.error("Error loading weather data:", err);
      setError("Failed to retrieve weather data from Open-Meteo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(location);
  }, [location, loadWeather]);

  const handleSelectLocation = (loc: LocationData) => {
    setLocation(loc);
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      
      {/* Top Header */}
      <Header
        currentLocation={location}
        onSelectLocation={handleSelectLocation}
        unitPreferences={unitPreferences}
        onUpdateUnits={handleUpdateUnits}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        isFallback={weather?.isFallback || false}
        onRefresh={() => loadWeather(location)}
        loading={loading}
        onOpenAiChat={() => setIsAiChatOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => loadWeather(location)}
              className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-bold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Current Weather Hero */}
        {loading || !weather ? (
          <WeatherHeroSkeleton />
        ) : (
          <WeatherHero
            weather={weather}
            unitPreferences={unitPreferences}
            darkMode={darkMode}
            onOpenAiInsights={() => {
              const el = document.getElementById('ai-insights-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {/* Gemini AI Intelligence Section */}
        {weather && (
          <div id="ai-insights-section">
            <AiInsightsCard
              weather={weather}
              unitPreferences={unitPreferences}
              onOpenAssistantChat={() => setIsAiChatOpen(true)}
            />
          </div>
        )}

        {/* 24-Hour Forecast Timeline & Charts */}
        {weather && (
          <HourlyForecast
            hourly={weather.hourly}
            unitPreferences={unitPreferences}
          />
        )}

        {/* 7-Day Extended Forecast */}
        {weather && (
          <DailyForecast
            daily={weather.daily}
            unitPreferences={unitPreferences}
          />
        )}

        {/* Multi-Metric Analytics Charts */}
        {weather && (
          <WeatherCharts
            weather={weather}
            unitPreferences={unitPreferences}
          />
        )}

        {/* Interactive Leaflet Map */}
        {weather && (
          <WeatherMap
            location={location}
            weather={weather}
            unitPreferences={unitPreferences}
          />
        )}

        {/* Global Capitals Preset Hub */}
        <QuickPresets
          currentLocationId={location.id}
          onSelectCity={handleSelectLocation}
        />

      </main>

      {/* Floating Chat Trigger FAB */}
      <button
        onClick={() => setIsAiChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-2xl shadow-sky-500/30 transition-all hover:scale-110 active:scale-95 flex items-center gap-2 group"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        <span className="hidden sm:inline font-bold text-xs tracking-wide">Ask Zenith AI</span>
      </button>

      {/* Conversational AI Chat Modal Drawer */}
      {weather && (
        <AiAssistantModal
          isOpen={isAiChatOpen}
          onClose={() => setIsAiChatOpen(false)}
          weather={weather}
          unitPreferences={unitPreferences}
        />
      )}

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800 bg-slate-950 py-8 px-4 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2 font-bold text-slate-400">
          <Compass className="w-4 h-4 text-sky-400" />
          <span>Weather Intelligence Platform</span>
        </div>
        <p>
          Real-time weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">Open-Meteo APIs</a>. AI Insights generated via <a href="https://deepmind.google/technologies/gemini/" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Google Gemini AI</a>.
        </p>
      </footer>
    </div>
  );
}
