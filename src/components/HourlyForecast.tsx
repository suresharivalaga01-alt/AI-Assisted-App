import React, { useState } from 'react';
import { Clock, Thermometer, CloudRain, Wind, Sun, Cloud, CloudSun, CloudDrizzle, CloudSnow, CloudLightning, CloudFog } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { HourlyForecastData, UnitPreferences } from '../types';
import { getWmoCondition } from '../utils/wmoInterpreter';
import { formatTemp, formatWind } from '../services/weatherApi';

interface HourlyForecastProps {
  hourly: HourlyForecastData;
  unitPreferences: UnitPreferences;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, unitPreferences }) => {
  const [chartMetric, setChartMetric] = useState<'temp' | 'rain' | 'wind'>('temp');

  // Format first 24 hours for timeline and chart
  const next24 = (hourly.time || []).slice(0, 24).map((timeStr, idx) => {
    const d = new Date(timeStr);
    const timeLabel = d.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    const code = hourly.weatherCode?.[idx] ?? 0;
    const wmo = getWmoCondition(code);
    const rawTemp = hourly.temperature?.[idx] ?? 0;
    const displayTemp = unitPreferences.temp === 'F' ? Math.round((rawTemp * 9) / 5 + 32) : rawTemp;
    const rainProb = hourly.precipitationProbability?.[idx] ?? 0;
    const windSpd = hourly.windSpeed?.[idx] ?? 0;

    return {
      time: timeLabel,
      fullTime: timeStr,
      temp: displayTemp,
      rawTemp,
      rainProb,
      wind: windSpd,
      weatherCode: code,
      wmo
    };
  });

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

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl backdrop-blur-xl">
      
      {/* Header & Chart Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-sky-400" />
          <h3 className="text-lg font-bold text-slate-100">24-Hour Forecast Timeline</h3>
        </div>

        <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs font-semibold">
          <button
            onClick={() => setChartMetric('temp')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              chartMetric === 'temp'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp</span>
          </button>
          <button
            onClick={() => setChartMetric('rain')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              chartMetric === 'rain'
                ? 'bg-blue-500 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>Rain %</span>
          </button>
          <button
            onClick={() => setChartMetric('wind')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              chartMetric === 'wind'
                ? 'bg-indigo-500 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind</span>
          </button>
        </div>
      </div>

      {/* Recharts Chart Visualization */}
      <div className="h-44 w-full mb-6 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartMetric === 'temp' ? (
            <AreaChart data={next24} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{data.time}</div>
                        <div className="text-sky-400 font-semibold mt-0.5">
                          Temp: {data.temp}°{unitPreferences.temp}
                        </div>
                        <div className="text-slate-400">{data.wmo.label}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="temp" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#tempGradient)" />
            </AreaChart>
          ) : chartMetric === 'rain' ? (
            <BarChart data={next24} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{data.time}</div>
                        <div className="text-blue-400 font-semibold mt-0.5">
                          Rain Prob: {data.rainProb}%
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="rainProb" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={next24} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{data.time}</div>
                        <div className="text-indigo-400 font-semibold mt-0.5">
                          Wind: {formatWind(data.wind, unitPreferences.wind)}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="wind" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#windGradient)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Horizontal Scrollable Hour Pills */}
      <div className="flex gap-3 overflow-x-auto pb-2 pt-1 no-scrollbar">
        {next24.map((item, idx) => (
          <div
            key={idx}
            className="flex-shrink-0 w-20 p-3 rounded-2xl bg-slate-800/40 border border-slate-800 hover:border-sky-500/40 flex flex-col items-center justify-between gap-2 transition-all hover:scale-105"
          >
            <span className="text-xs font-semibold text-slate-400">{item.time}</span>
            <div className="my-1">{renderMiniIcon(item.wmo.iconName)}</div>
            <span className="text-sm font-bold text-slate-100">{item.temp}°</span>
            {item.rainProb > 10 ? (
              <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-full">
                {item.rainProb}%
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 font-medium">--</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
