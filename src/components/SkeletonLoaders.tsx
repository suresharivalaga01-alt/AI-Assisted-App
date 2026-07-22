import React from 'react';

export const WeatherHeroSkeleton: React.FC = () => {
  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 md:p-8 animate-pulse">
      <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-slate-800 rounded-xl" />
          <div className="h-4 w-32 bg-slate-800/60 rounded-lg" />
        </div>
        <div className="h-10 w-36 bg-slate-800 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-8">
        <div className="lg:col-span-7 flex items-center gap-6">
          <div className="w-24 h-24 bg-slate-800 rounded-3xl shrink-0" />
          <div className="space-y-3">
            <div className="h-14 w-40 bg-slate-800 rounded-2xl" />
            <div className="h-5 w-28 bg-slate-800/60 rounded-lg" />
          </div>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="h-28 bg-slate-800 rounded-2xl" />
          <div className="h-28 bg-slate-800 rounded-2xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-20 bg-slate-800/60 rounded-2xl" />
        ))}
      </div>
    </div>
  );
};
