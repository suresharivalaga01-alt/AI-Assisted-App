import { WmoCondition } from '../types';

export const WMO_MAP: Record<number, WmoCondition> = {
  0: {
    code: 0,
    label: 'Clear Sky',
    description: 'Bright sunny skies with zero cloud obstruction',
    iconName: 'Sun',
    category: 'clear',
    bgGradientLight: 'from-amber-400/20 via-sky-300/20 to-blue-500/20',
    bgGradientDark: 'from-amber-950/30 via-slate-900 to-indigo-950'
  },
  1: {
    code: 1,
    label: 'Mainly Clear',
    description: 'Mostly sunny with occasional light wispy clouds',
    iconName: 'SunDim',
    category: 'clear',
    bgGradientLight: 'from-amber-300/20 via-sky-200/20 to-blue-400/20',
    bgGradientDark: 'from-sky-950/30 via-slate-900 to-slate-950'
  },
  2: {
    code: 2,
    label: 'Partly Cloudy',
    description: 'Scattered clouds with intermittent sunny breaks',
    iconName: 'CloudSun',
    category: 'cloudy',
    bgGradientLight: 'from-sky-300/20 via-slate-200/30 to-indigo-300/20',
    bgGradientDark: 'from-sky-900/30 via-slate-900 to-indigo-950'
  },
  3: {
    code: 3,
    label: 'Overcast',
    description: 'Dense cloud cover shrouding the sky',
    iconName: 'Cloud',
    category: 'cloudy',
    bgGradientLight: 'from-slate-300/30 via-gray-200/40 to-slate-400/30',
    bgGradientDark: 'from-slate-800/40 via-slate-900 to-zinc-950'
  },
  45: {
    code: 45,
    label: 'Foggy',
    description: 'Thick fog reducing surface visibility',
    iconName: 'CloudFog',
    category: 'fog',
    bgGradientLight: 'from-zinc-300/30 via-slate-300/30 to-gray-400/20',
    bgGradientDark: 'from-zinc-900/50 via-slate-900 to-slate-950'
  },
  48: {
    code: 48,
    label: 'Rime Fog',
    description: 'Freezing fog forming frost layers on surface objects',
    iconName: 'CloudFog',
    category: 'fog',
    bgGradientLight: 'from-cyan-200/30 via-slate-300/30 to-sky-300/20',
    bgGradientDark: 'from-cyan-950/40 via-slate-900 to-slate-950'
  },
  51: {
    code: 51,
    label: 'Light Drizzle',
    description: 'Fine mist-like rainfall',
    iconName: 'CloudDrizzle',
    category: 'drizzle',
    bgGradientLight: 'from-sky-300/30 via-blue-200/30 to-slate-400/20',
    bgGradientDark: 'from-sky-950/40 via-slate-900 to-slate-950'
  },
  53: {
    code: 53,
    label: 'Moderate Drizzle',
    description: 'Steady fine rainfall with overcast skies',
    iconName: 'CloudDrizzle',
    category: 'drizzle',
    bgGradientLight: 'from-sky-400/30 via-blue-300/30 to-slate-400/30',
    bgGradientDark: 'from-blue-950/40 via-slate-900 to-slate-950'
  },
  55: {
    code: 55,
    label: 'Dense Drizzle',
    description: 'Heavy drizzle dampening ground quickly',
    iconName: 'CloudDrizzle',
    category: 'drizzle',
    bgGradientLight: 'from-blue-400/30 via-indigo-300/30 to-slate-500/30',
    bgGradientDark: 'from-indigo-950/40 via-slate-900 to-slate-950'
  },
  61: {
    code: 61,
    label: 'Slight Rain',
    description: 'Gentle rainfall showers',
    iconName: 'CloudRain',
    category: 'rain',
    bgGradientLight: 'from-blue-400/30 via-sky-300/30 to-indigo-400/30',
    bgGradientDark: 'from-blue-950/50 via-slate-900 to-slate-950'
  },
  63: {
    code: 63,
    label: 'Moderate Rain',
    description: 'Continuous steady rain',
    iconName: 'CloudRain',
    category: 'rain',
    bgGradientLight: 'from-blue-500/30 via-sky-400/30 to-slate-600/30',
    bgGradientDark: 'from-blue-950/60 via-slate-900 to-zinc-950'
  },
  65: {
    code: 65,
    label: 'Heavy Rain',
    description: 'Torrential rain with high precipitation rate',
    iconName: 'CloudRainWind',
    category: 'rain',
    bgGradientLight: 'from-slate-600/40 via-blue-600/30 to-indigo-700/30',
    bgGradientDark: 'from-blue-950/80 via-slate-900 to-black'
  },
  71: {
    code: 71,
    label: 'Light Snow',
    description: 'Gentle falling snowflakes',
    iconName: 'CloudSnow',
    category: 'snow',
    bgGradientLight: 'from-cyan-100/40 via-sky-200/40 to-blue-200/30',
    bgGradientDark: 'from-cyan-950/40 via-slate-900 to-slate-950'
  },
  73: {
    code: 73,
    label: 'Moderate Snow',
    description: 'Steady snowfall accumulating on surfaces',
    iconName: 'CloudSnow',
    category: 'snow',
    bgGradientLight: 'from-cyan-200/40 via-slate-200/40 to-sky-300/30',
    bgGradientDark: 'from-sky-950/50 via-slate-900 to-slate-950'
  },
  75: {
    code: 75,
    label: 'Heavy Snow',
    description: 'Dense snowstorm with accumulating drifts',
    iconName: 'Snowflake',
    category: 'snow',
    bgGradientLight: 'from-sky-300/40 via-indigo-200/40 to-cyan-400/30',
    bgGradientDark: 'from-cyan-950/60 via-slate-900 to-zinc-950'
  },
  80: {
    code: 80,
    label: 'Rain Showers',
    description: 'Passing rain showers with brief sun gaps',
    iconName: 'CloudRain',
    category: 'rain',
    bgGradientLight: 'from-sky-400/30 via-indigo-300/30 to-blue-400/30',
    bgGradientDark: 'from-sky-950/50 via-slate-900 to-slate-950'
  },
  81: {
    code: 81,
    label: 'Moderate Showers',
    description: 'Frequent rain showers',
    iconName: 'CloudRain',
    category: 'rain',
    bgGradientLight: 'from-blue-500/30 via-sky-400/30 to-slate-500/30',
    bgGradientDark: 'from-blue-950/60 via-slate-900 to-zinc-950'
  },
  82: {
    code: 82,
    label: 'Violent Showers',
    description: 'Sudden intense downpours',
    iconName: 'CloudRainWind',
    category: 'rain',
    bgGradientLight: 'from-indigo-600/30 via-blue-600/30 to-slate-700/40',
    bgGradientDark: 'from-indigo-950/80 via-slate-900 to-black'
  },
  95: {
    code: 95,
    label: 'Thunderstorm',
    description: 'Thunderstorm activity with lightning lightning and gusty winds',
    iconName: 'CloudLightning',
    category: 'storm',
    bgGradientLight: 'from-amber-500/30 via-indigo-600/30 to-slate-800/40',
    bgGradientDark: 'from-amber-950/40 via-purple-950/50 to-slate-950'
  },
  96: {
    code: 96,
    label: 'Thunderstorm with Hail',
    description: 'Severe thunderstorm accompanied by light hail',
    iconName: 'CloudLightning',
    category: 'storm',
    bgGradientLight: 'from-purple-500/30 via-indigo-600/30 to-slate-800/40',
    bgGradientDark: 'from-purple-950/60 via-slate-900 to-black'
  },
  99: {
    code: 99,
    label: 'Severe Hailstorm',
    description: 'Intense hailstorm with dangerous gusts and heavy hail',
    iconName: 'CloudLightning',
    category: 'storm',
    bgGradientLight: 'from-purple-600/40 via-red-500/30 to-slate-900/50',
    bgGradientDark: 'from-red-950/50 via-purple-950/70 to-black'
  }
};

export function getWmoCondition(code: number): WmoCondition {
  return (
    WMO_MAP[code] || {
      code,
      label: 'Variable Conditions',
      description: 'Mixed atmospheric conditions',
      iconName: 'Cloud',
      category: 'cloudy',
      bgGradientLight: 'from-sky-300/20 via-slate-200/30 to-indigo-300/20',
      bgGradientDark: 'from-sky-900/30 via-slate-900 to-indigo-950'
    }
  );
}
