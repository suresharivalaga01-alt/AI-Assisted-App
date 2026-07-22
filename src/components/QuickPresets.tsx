import React from 'react';
import { Globe, MapPin } from 'lucide-react';
import { LocationData } from '../types';
import { POPULAR_CITIES } from '../services/weatherApi';

interface QuickPresetsProps {
  currentLocationId: number;
  onSelectCity: (loc: LocationData) => void;
}

export const QuickPresets: React.FC<QuickPresetsProps> = ({ currentLocationId, onSelectCity }) => {
  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl backdrop-blur-xl">
      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-800">
        <Globe className="w-5 h-5 text-sky-400" />
        <h3 className="text-lg font-bold text-slate-100">Global Meteorological Hubs</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {POPULAR_CITIES.map((city) => {
          const isSelected = city.id === currentLocationId;
          return (
            <button
              key={city.id}
              onClick={() => onSelectCity(city)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-md ring-1 ring-sky-500/30'
                  : 'bg-slate-800/40 border-slate-800/80 hover:bg-slate-800/80 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-sky-300' : 'text-slate-400'}`} />
                <span className="text-[10px] font-mono text-slate-400">{city.country_code}</span>
              </div>
              <div className="text-xs font-bold truncate leading-snug">{city.name}</div>
              <div className="text-[10px] text-slate-400 truncate">{city.country}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
