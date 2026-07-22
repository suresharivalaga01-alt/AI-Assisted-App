import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Droplets, Wind, Sunrise, Sunset, Sun, Cloud, CloudSun, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, CloudFog } from 'lucide-react';
import { DailyForecastData, UnitPreferences } from '../types';
import { getWmoCondition } from '../utils/wmoInterpreter';
import { formatTemp, formatWind, formatPrecip } from '../services/weatherApi';

interface DailyForecastProps {
  daily: DailyForecastData;
  unitPreferences: UnitPreferences;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unitPreferences }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const times = daily.time || [];
  
  // Calculate week overall min and max for range bar alignment
  const weekMin = Math.min(...(daily.temperatureMin || [0]));
  const weekMax = Math.max(...(daily.temperatureMax || [30]));
  const weekRange = Math.max(weekMax - weekMin, 1);

  const renderMiniIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return <Sun className="w-5 h-5 text-amber-400" />;
      case 'CloudSun': return <CloudSun className="w-5 h-5 text-sky-300" />;
      case 'Cloud': return <Cloud className="w-5 h-5 text-slate-300" />;
      case 'CloudFog': return <CloudFog className="w-5 h-5 text-slate-400" />;
      case 'CloudDrizzle': return <CloudDrizzle className="w-5 h-5 text-sky-400" />;
      case 'CloudRain':
      case 'CloudRainWind': return <CloudRain className="w-5 h-5 text-blue-400" />;
      case 'CloudSnow':
      case 'Snowflake': return <CloudSnow className="w-5 h-5 text-cyan-200" />;
      case 'CloudLightning': return <CloudLightning className="w-5 h-5 text-amber-400" />;
      default: return <Cloud className="w-5 h-5 text-slate-300" />;
    }
  };

  const formatDayName = (isoStr: string, idx: number) => {
    if (idx === 0) return 'Today';
    try {
      const d = new Date(isoStr + 'T00:00:00');
      return d.toLocaleDateString([], { weekday: 'short' });
    } catch {
      return `Day ${idx + 1}`;
    }
  };

  const formatDateLabel = (isoStr: string) => {
    try {
      const d = new Date(isoStr + 'T00:00:00');
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  const formatTimeOnly = (isoStr?: string) => {
    if (!isoStr) return '--:--';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr.slice(11, 16);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl backdrop-blur-xl">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-sky-400" />
          <h3 className="text-lg font-bold text-slate-100">7-Day Extended Forecast</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">Click day for details</span>
      </div>

      <div className="space-y-3">
        {times.slice(0, 7).map((timeStr, idx) => {
          const code = daily.weatherCode?.[idx] ?? 0;
          const wmo = getWmoCondition(code);
          const maxT = daily.temperatureMax?.[idx] ?? 0;
          const minT = daily.temperatureMin?.[idx] ?? 0;
          const precipSum = daily.precipitationSum?.[idx] ?? 0;
          const rainProbMax = daily.precipitationProbabilityMax?.[idx] ?? 0;
          const windMax = daily.windSpeedMax?.[idx] ?? 0;
          const sunrise = daily.sunrise?.[idx];
          const sunset = daily.sunset?.[idx];

          const isExpanded = expandedIndex === idx;

          // Calculate bar offsets
          const leftPercent = ((minT - weekMin) / weekRange) * 100;
          const widthPercent = Math.max(((maxT - minT) / weekRange) * 100, 8);

          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isExpanded
                  ? 'bg-slate-800/80 border-sky-500/40 shadow-lg'
                  : 'bg-slate-800/40 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Main Summary Row */}
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="w-full p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-left"
              >
                {/* Day & Icon */}
                <div className="flex items-center gap-4 w-48 shrink-0">
                  <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-700/50">
                    {renderMiniIcon(wmo.iconName)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-100">{formatDayName(timeStr, idx)}</div>
                    <div className="text-xs text-slate-400">{formatDateLabel(timeStr)}</div>
                  </div>
                </div>

                {/* Condition Label */}
                <div className="text-xs font-semibold text-slate-300 md:w-36 shrink-0 truncate">
                  {wmo.label}
                </div>

                {/* Rain probability tag */}
                <div className="text-xs md:w-24 shrink-0 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className={rainProbMax > 20 ? "text-blue-400 font-semibold" : "text-slate-400"}>
                    {rainProbMax}%
                  </span>
                </div>

                {/* Temperature Range Bar Visualizer */}
                <div className="flex items-center gap-3 flex-1 max-w-xs my-1 md:my-0">
                  <span className="text-xs font-bold text-slate-400 w-8 text-right">
                    {formatTemp(minT, unitPreferences.temp)}
                  </span>
                  <div className="flex-1 bg-slate-950 h-2 rounded-full relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-100 w-8">
                    {formatTemp(maxT, unitPreferences.temp)}
                  </span>
                </div>

                {/* Expand Toggle Chevron */}
                <div className="text-slate-400 ml-2">
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-sky-400" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Expanded Detail Panel */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-700/50 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-900/40">
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-400" />
                      <span>Precipitation</span>
                    </div>
                    <div className="font-bold text-slate-200">
                      {formatPrecip(precipSum, unitPreferences.precip)}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Wind className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Max Wind</span>
                    </div>
                    <div className="font-bold text-slate-200">
                      {formatWind(windMax, unitPreferences.wind)}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Sunrise className="w-3.5 h-3.5 text-amber-400" />
                      <span>Sunrise</span>
                    </div>
                    <div className="font-bold text-slate-200">{formatTimeOnly(sunrise)}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/40">
                    <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                      <Sunset className="w-3.5 h-3.5 text-orange-400" />
                      <span>Sunset</span>
                    </div>
                    <div className="font-bold text-slate-200">{formatTimeOnly(sunset)}</div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
