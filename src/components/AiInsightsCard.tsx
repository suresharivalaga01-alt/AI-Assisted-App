import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shirt,
  Car,
  Activity,
  AlertTriangle,
  Clock,
  RefreshCw,
  CheckCircle2,
  Bike,
  Sprout,
  WashingMachine,
  Footprints,
  Info
} from 'lucide-react';
import { FullWeatherData, UnitPreferences, AiWeatherInsights } from '../types';

interface AiInsightsCardProps {
  weather: FullWeatherData;
  unitPreferences: UnitPreferences;
  onOpenAssistantChat: () => void;
}

export const AiInsightsCard: React.FC<AiInsightsCardProps> = ({
  weather,
  unitPreferences,
  onOpenAssistantChat
}) => {
  const [insights, setInsights] = useState<AiWeatherInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'activities' | 'clothing' | 'travel' | 'alerts'>('overview');

  const fetchAiInsights = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/weather-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: weather.location,
          current: weather.current,
          hourly: weather.hourly,
          daily: weather.daily,
          unitPreferences
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI insights from server');
      }

      const data: AiWeatherInsights = await response.json();
      setInsights(data);
    } catch (err: any) {
      console.error('Error loading AI insights:', err);
      setError(err?.message || 'Could not load AI weather insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAiInsights();
  }, [weather.location.id, unitPreferences.temp]);

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl relative overflow-hidden backdrop-blur-xl">
      
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Gemini Weather Intelligence
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                AI Powered
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Personalized activity, travel, outfit, and health recommendations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAiInsights}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Refresh AI Insights"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={onOpenAssistantChat}
            className="px-3 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Ask Follow-up</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-5 no-scrollbar border-b border-slate-800/60">
        {[
          { id: 'overview', label: 'Executive Summary', icon: Info },
          { id: 'activities', label: 'Outdoor Activities', icon: Activity },
          { id: 'clothing', label: 'Outfit & Gear', icon: Shirt },
          { id: 'travel', label: 'Travel & Driving', icon: Car },
          { id: 'alerts', label: 'Health & Alerts', icon: AlertTriangle, badge: insights?.healthAlerts?.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge ? (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3 animate-pulse">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-200">Analyzing weather patterns with Gemini AI...</p>
          <p className="text-xs text-slate-400 mt-1">Evaluating wind, UV, humidity & rain projections</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={fetchAiInsights}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold"
          >
            Retry
          </button>
        </div>
      ) : insights ? (
        <div>
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/20 via-slate-800/40 to-indigo-900/20 border border-purple-500/20">
                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  {insights.summary}
                </p>
              </div>

              {/* Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {insights.highlights?.map((hl, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/60 text-xs text-slate-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              {/* Time of Day Advice */}
              {insights.timeOfDayAdvice && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    Daily Timeline Advice
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40">
                      <div className="text-xs font-bold text-amber-300 mb-1">Morning (6 AM - 12 PM)</div>
                      <div className="text-xs text-slate-300">{insights.timeOfDayAdvice.morning}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40">
                      <div className="text-xs font-bold text-sky-300 mb-1">Afternoon (12 PM - 6 PM)</div>
                      <div className="text-xs text-slate-300">{insights.timeOfDayAdvice.afternoon}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40">
                      <div className="text-xs font-bold text-indigo-300 mb-1">Evening (6 PM - Midnight)</div>
                      <div className="text-xs text-slate-300">{insights.timeOfDayAdvice.evening}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: OUTDOOR ACTIVITIES */}
          {activeTab === 'activities' && insights.activities && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Footprints className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Running & Jogging</div>
                  <div className="text-sm font-semibold text-slate-100 mt-0.5">{insights.activities.running}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cycling & Biking</div>
                  <div className="text-sm font-semibold text-slate-100 mt-0.5">{insights.activities.cycling}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gardening & Plants</div>
                  <div className="text-sm font-semibold text-slate-100 mt-0.5">{insights.activities.gardening}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <WashingMachine className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outdoor Laundry</div>
                  <div className="text-sm font-semibold text-slate-100 mt-0.5">{insights.activities.laundry}</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OUTFIT & CLOTHING */}
          {activeTab === 'clothing' && (
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                <Shirt className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 mb-1">Layering & Gear Advice</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">{insights.clothing}</p>
              </div>
            </div>
          )}

          {/* TAB 4: TRAVEL & DRIVING */}
          {activeTab === 'travel' && (
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                <Car className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100 mb-1">Commute & Road Safety</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">{insights.travel}</p>
              </div>
            </div>
          )}

          {/* TAB 5: ALERTS & HEALTH */}
          {activeTab === 'alerts' && (
            <div className="space-y-3">
              {insights.healthAlerts && insights.healthAlerts.length > 0 ? (
                insights.healthAlerts.map((alert, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="font-medium leading-relaxed">{alert}</div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 rounded-2xl bg-slate-800/30 border border-slate-800">
                  No active weather advisories or severe heatwave/storm health risks detected today.
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
