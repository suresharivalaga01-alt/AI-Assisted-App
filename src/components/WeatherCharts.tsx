import React, { useState } from 'react';
import { BarChart2, LineChart as LineChartIcon, Thermometer, CloudRain, Wind, Droplets, Sun, Cloud } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { FullWeatherData, UnitPreferences } from '../types';
import { formatWind } from '../services/weatherApi';

interface WeatherChartsProps {
  weather: FullWeatherData;
  unitPreferences: UnitPreferences;
}

export const WeatherCharts: React.FC<WeatherChartsProps> = ({ weather, unitPreferences }) => {
  const [selectedMetric, setSelectedMetric] = useState<'temp' | 'rain' | 'wind' | 'humidity' | 'uv' | 'cloud'>('temp');
  const [timeframe, setTimeframe] = useState<'24h' | '7d'>('24h');

  // Prepare 24h data
  const hourlyData = (weather.hourly.time || []).slice(0, 24).map((timeStr, idx) => {
    const d = new Date(timeStr);
    const rawTemp = weather.hourly.temperature?.[idx] ?? 0;
    const temp = unitPreferences.temp === 'F' ? Math.round((rawTemp * 9) / 5 + 32) : rawTemp;

    return {
      label: d.toLocaleTimeString([], { hour: 'numeric', hour12: true }),
      temp,
      rainProb: weather.hourly.precipitationProbability?.[idx] ?? 0,
      precip: weather.hourly.precipitation?.[idx] ?? 0,
      wind: weather.hourly.windSpeed?.[idx] ?? 0,
      humidity: weather.hourly.relativeHumidity?.[idx] ?? 0,
      uv: weather.hourly.uvIndex?.[idx] ?? 0,
      cloud: weather.hourly.cloudCover?.[idx] ?? 0
    };
  });

  // Prepare 7d data
  const dailyData = (weather.daily.time || []).slice(0, 7).map((timeStr, idx) => {
    const d = new Date(timeStr + 'T00:00:00');
    const rawMax = weather.daily.temperatureMax?.[idx] ?? 0;
    const rawMin = weather.daily.temperatureMin?.[idx] ?? 0;
    const maxTemp = unitPreferences.temp === 'F' ? Math.round((rawMax * 9) / 5 + 32) : rawMax;
    const minTemp = unitPreferences.temp === 'F' ? Math.round((rawMin * 9) / 5 + 32) : rawMin;

    return {
      label: d.toLocaleDateString([], { weekday: 'short' }),
      maxTemp,
      minTemp,
      rainProb: weather.daily.precipitationProbabilityMax?.[idx] ?? 0,
      precipSum: weather.daily.precipitationSum?.[idx] ?? 0,
      windMax: weather.daily.windSpeedMax?.[idx] ?? 0,
      humidity: 60, // representative
      uv: 6,
      cloud: 40
    };
  });

  const currentChartData = timeframe === '24h' ? hourlyData : dailyData;

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl backdrop-blur-xl">
      
      {/* Chart Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <BarChart2 className="w-5 h-5 text-purple-400" />
          <div>
            <h3 className="text-lg font-bold text-slate-100">Meteorological Analytics & Charts</h3>
            <p className="text-xs text-slate-400">Interactive trends across key atmosphere parameters</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Timeframe selector */}
          <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setTimeframe('24h')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                timeframe === '24h' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              24 Hours
            </button>
            <button
              onClick={() => setTimeframe('7d')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                timeframe === '7d' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 Days
            </button>
          </div>
        </div>
      </div>

      {/* Metric Selector Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mb-6">
        {[
          { id: 'temp', label: 'Temperature', icon: Thermometer, color: 'text-sky-400' },
          { id: 'rain', label: 'Rain Probability', icon: CloudRain, color: 'text-blue-400' },
          { id: 'wind', label: 'Wind Speed', icon: Wind, color: 'text-indigo-400' },
          { id: 'humidity', label: 'Humidity', icon: Droplets, color: 'text-cyan-400' },
          { id: 'uv', label: 'UV Index', icon: Sun, color: 'text-amber-400' },
          { id: 'cloud', label: 'Cloud Cover', icon: Cloud, color: 'text-slate-300' }
        ].map((metric) => {
          const Icon = metric.icon;
          const isSelected = selectedMetric === metric.id;
          return (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id as any)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all ${
                isSelected
                  ? 'bg-slate-800 border-purple-500 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500/30'
                  : 'bg-slate-800/40 border-slate-800/80 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${metric.color}`} />
              <span className="text-xs font-semibold text-slate-200 leading-snug">{metric.label}</span>
            </button>
          );
        })}
      </div>

      {/* Recharts Container */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {selectedMetric === 'temp' ? (
            timeframe === '24h' ? (
              <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                          <div className="font-bold text-slate-200">{d.label}</div>
                          <div className="text-sky-400 font-semibold mt-0.5">
                            Temperature: {d.temp}°{unitPreferences.temp}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="temp" stroke="#38bdf8" strokeWidth={3} fill="url(#tempArea)" />
              </AreaChart>
            ) : (
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                          <div className="font-bold text-slate-200">{d.label}</div>
                          <div className="text-amber-400 font-semibold">High: {d.maxTemp}°</div>
                          <div className="text-sky-400 font-semibold">Low: {d.minTemp}°</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar dataKey="maxTemp" name="High Temp" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="minTemp" name="Low Temp" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            )
          ) : selectedMetric === 'rain' ? (
            <BarChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{d.label}</div>
                        <div className="text-blue-400 font-semibold">Rain Probability: {d.rainProb}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="rainProb" name="Precipitation %" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : selectedMetric === 'wind' ? (
            <AreaChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    const val = timeframe === '24h' ? d.wind : d.windMax;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{d.label}</div>
                        <div className="text-indigo-400 font-semibold">
                          Wind Speed: {formatWind(val, unitPreferences.wind)}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey={timeframe === '24h' ? 'wind' : 'windMax'} stroke="#818cf8" strokeWidth={3} fill="url(#windArea)" />
            </AreaChart>
          ) : selectedMetric === 'humidity' ? (
            <LineChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{d.label}</div>
                        <div className="text-cyan-400 font-semibold">Humidity: {d.humidity}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line type="monotone" dataKey="humidity" stroke="#22d3ee" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          ) : selectedMetric === 'uv' ? (
            <BarChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 12]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{d.label}</div>
                        <div className="text-amber-400 font-semibold">UV Index: {d.uv}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="uv" fill="#fbbf24" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="cloudArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs">
                        <div className="font-bold text-slate-200">{d.label}</div>
                        <div className="text-slate-300 font-semibold">Cloud Cover: {d.cloud}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="cloud" stroke="#94a3b8" strokeWidth={3} fill="url(#cloudArea)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
