import React from 'react';
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
  ShieldAlert,
  ArrowUp,
  ArrowDown,
  Navigation,
  Sparkles
} from 'lucide-react';
import { FullWeatherData, UnitPreferences } from '../types';
import { getWmoCondition } from '../utils/wmoInterpreter';
import { formatTemp, formatWind, formatPrecip } from '../services/weatherApi';

interface WeatherHeroProps {
  weather: FullWeatherData;
  unitPreferences: UnitPreferences;
  darkMode: boolean;
  onOpenAiInsights: () => void;
}

export const WeatherHero: React.FC<WeatherHeroProps> = ({
  weather,
  unitPreferences,
  darkMode,
  onOpenAiInsights
}) => {
  const { location, current, daily } = weather;
  const wmo = getWmoCondition(current.weatherCode);

  // Map icon string to Lucide icon component
  const renderWeatherIcon = (iconName: string, className = "w-16 h-16") => {
    switch (iconName) {
      case 'Sun':
        return <Sun className={`${className} text-amber-400 animate-pulse`} />;
      case 'SunDim':
        return <Sun className={`${className} text-amber-300`} />;
      case 'CloudSun':
        return <CloudSun className={`${className} text-sky-300`} />;
      case 'Cloud':
        return <Cloud className={`${className} text-slate-300`} />;
      case 'CloudFog':
        return <CloudFog className={`${className} text-slate-400`} />;
      case 'CloudDrizzle':
        return <CloudDrizzle className={`${className} text-sky-400 animate-bounce`} />;
      case 'CloudRain':
      case 'CloudRainWind':
        return <CloudRain className={`${className} text-blue-400 animate-bounce`} />;
      case 'CloudSnow':
      case 'Snowflake':
        return <CloudSnow className={`${className} text-cyan-200 animate-pulse`} />;
      case 'CloudLightning':
        return <CloudLightning className={`${className} text-amber-400 animate-pulse`} />;
      default:
        return <Cloud className={`${className} text-slate-300`} />;
    }
  };

  // Helper for UV rating
  const getUvRating = (uv: number) => {
    if (uv <= 2) return { label: 'Low', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (uv <= 5) return { label: 'Moderate', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    if (uv <= 7) return { label: 'High', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' };
    if (uv <= 10) return { label: 'Very High', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' };
    return { label: 'Extreme', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
  };

  const uvRating = getUvRating(current.uvIndex);

  // High & Low for today
  const todayHigh = daily?.temperatureMax?.[0] ?? current.temperature;
  const todayLow = daily?.temperatureMin?.[0] ?? current.temperature;

  // Format sunrise/sunset
  const formatTime = (iso?: string) => {
    if (!iso) return '--:--';
    try {
      const date = new Date(iso);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return iso.slice(11, 16);
    }
  };

  const sunriseStr = formatTime(daily?.sunrise?.[0]);
  const sunsetStr = formatTime(daily?.sunset?.[0]);

  const gradientClass = darkMode ? wmo.bgGradientDark : wmo.bgGradientLight;

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradientClass} border border-slate-800/60 p-6 md:p-8 shadow-2xl transition-all duration-700`}>
      
      {/* Background Weather Ambient Particles/Decoration */}
      <div className="absolute -right-10 -top-10 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-10 -bottom-10 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-700/40">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              {location.name}
            </h2>
            {location.country_code && (
              <span className="text-xs font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md">
                {location.country_code}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1 font-medium">
            {[location.admin1, location.country].filter(Boolean).join(', ')}
            {location.timezone && <span className="ml-2 text-xs text-slate-400">• {location.timezone}</span>}
          </p>
        </div>

        {/* Quick AI Trigger Button */}
        <button
          onClick={onOpenAiInsights}
          className="self-start md:self-auto px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500/20 via-blue-500/20 to-indigo-500/20 border border-sky-500/30 hover:border-sky-400 text-sky-200 hover:text-white flex items-center gap-2 text-xs font-semibold backdrop-blur-md transition-all shadow-lg hover:scale-105 active:scale-95 group"
        >
          <Sparkles className="w-4 h-4 text-sky-400 group-hover:rotate-12 transition-transform" />
          <span>Generate Gemini AI Weather Summary</span>
        </button>
      </div>

      {/* Main Temperature & Condition Display */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-8">
        
        {/* Left Column: Big Temperature & Icon */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative p-4 rounded-3xl bg-slate-900/40 border border-slate-700/50 backdrop-blur-md shadow-inner flex items-center justify-center">
            {renderWeatherIcon(wmo.iconName, "w-20 h-20 sm:w-24 sm:h-24")}
          </div>

          <div>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl sm:text-7xl font-black text-slate-100 tracking-tighter">
                {formatTemp(current.temperature, unitPreferences.temp)}
              </span>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-sky-300">
                  {current.weatherCondition}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  Feels like {formatTemp(current.feelsLike, unitPreferences.temp)}
                </span>
              </div>
            </div>

            {/* High / Low pills */}
            <div className="flex items-center gap-3 mt-3 text-xs font-semibold">
              <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                <ArrowUp className="w-3.5 h-3.5" /> High: {formatTemp(todayHigh, unitPreferences.temp)}
              </span>
              <span className="flex items-center gap-1 text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-lg">
                <ArrowDown className="w-3.5 h-3.5" /> Low: {formatTemp(todayLow, unitPreferences.temp)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Key Primary Indicators */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          
          {/* UV Index */}
          <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
              <span>UV Index</span>
              <Sun className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-slate-100">{current.uvIndex}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${uvRating.color}`}>
                {uvRating.label}
              </span>
            </div>
            {/* UV Gauge Bar */}
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min((current.uvIndex / 11) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Wind Speed & Compass */}
          <div className="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
              <span>Wind Speed</span>
              <Wind className="w-4 h-4 text-sky-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xl font-extrabold text-slate-100">
                {formatWind(current.windSpeed, unitPreferences.wind)}
              </span>
              <div
                className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-sky-400"
                style={{ transform: `rotate(${current.windDirection}deg)` }}
                title={`Wind direction: ${current.windDirection}°`}
              >
                <Navigation className="w-3.5 h-3.5 fill-current" />
              </div>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium truncate">
              Dir: {current.windDirection}°
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Grid (Humidity, Pressure, Visibility, Cloud Cover, Sunrise, Sunset) */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Humidity */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Droplets className="w-3.5 h-3.5 text-blue-400" />
            <span>Humidity</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{current.humidity}%</div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
            <div className="bg-blue-400 h-full rounded-full" style={{ width: `${current.humidity}%` }} />
          </div>
        </div>

        {/* Pressure */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Gauge className="w-3.5 h-3.5 text-indigo-400" />
            <span>Pressure</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{current.pressure} hPa</div>
          <div className="text-[10px] text-slate-400 mt-1">Barometric</div>
        </div>

        {/* Cloud Cover */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Cloud className="w-3.5 h-3.5 text-sky-400" />
            <span>Cloud Cover</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{current.cloudCover}%</div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
            <div className="bg-sky-400 h-full rounded-full" style={{ width: `${current.cloudCover}%` }} />
          </div>
        </div>

        {/* Visibility */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>Visibility</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{current.visibility} km</div>
          <div className="text-[10px] text-emerald-400 mt-1">
            {current.visibility >= 10 ? 'Clear view' : 'Reduced'}
          </div>
        </div>

        {/* Sunrise */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Sunrise className="w-3.5 h-3.5 text-amber-400" />
            <span>Sunrise</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{sunriseStr}</div>
          <div className="text-[10px] text-amber-300 mt-1">Dawn</div>
        </div>

        {/* Sunset */}
        <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
            <Sunset className="w-3.5 h-3.5 text-orange-400" />
            <span>Sunset</span>
          </div>
          <div className="text-lg font-bold text-slate-100">{sunsetStr}</div>
          <div className="text-[10px] text-orange-300 mt-1">Dusk</div>
        </div>

      </div>
    </div>
  );
};
