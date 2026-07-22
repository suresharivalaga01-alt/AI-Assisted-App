import { LocationData, FullWeatherData, UnitPreferences, CurrentWeatherData, HourlyForecastData, DailyForecastData } from '../types';
import { getWmoCondition } from '../utils/wmoInterpreter';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Popular default cities preset
export const POPULAR_CITIES: LocationData[] = [
  { id: 5128581, name: 'New York', latitude: 40.7128, longitude: -74.0060, country: 'United States', admin1: 'New York', country_code: 'US', timezone: 'America/New_York' },
  { id: 2643743, name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', admin1: 'England', country_code: 'GB', timezone: 'Europe/London' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japan', admin1: 'Tokyo', country_code: 'JP', timezone: 'Asia/Tokyo' },
  { id: 2988507, name: 'Paris', latitude: 48.8566, longitude: 2.3522, country: 'France', admin1: 'Île-de-France', country_code: 'FR', timezone: 'Europe/Paris' },
  { id: 2147714, name: 'Sydney', latitude: -33.8688, longitude: 151.2093, country: 'Australia', admin1: 'New South Wales', country_code: 'AU', timezone: 'Australia/Sydney' },
  { id: 292223, name: 'Dubai', latitude: 25.2048, longitude: 55.2708, country: 'United Arab Emirates', admin1: 'Dubai', country_code: 'AE', timezone: 'Asia/Dubai' },
  { id: 3413829, name: 'Reykjavik', latitude: 64.1466, longitude: -21.9426, country: 'Iceland', admin1: 'Capital Region', country_code: 'IS', timezone: 'Atlantic/Reykjavik' },
  { id: 3451190, name: 'Rio de Janeiro', latitude: -22.9068, longitude: -43.1729, country: 'Brazil', admin1: 'Rio de Janeiro', country_code: 'BR', timezone: 'America/Sao_Paulo' },
];

/**
 * Open-Meteo Geocoding Search
 */
export async function searchLocations(query: string): Promise<LocationData[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Geocoding failed with status ${res.status}`);
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.warn("Geocoding API search error, filtering preset fallback:", err);
    return POPULAR_CITIES.filter(c =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.country?.toLowerCase().includes(query.toLowerCase())
    );
  }
}

/**
 * Open-Meteo Reverse Geocode or Nearest Location from lat/lon
 */
export async function reverseGeocode(lat: number, lon: number): Promise<LocationData> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)}&count=1`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        return data.results[0];
      }
    }
  } catch {
    // ignore
  }

  return {
    id: Math.floor(Math.random() * 100000),
    name: "My Location",
    latitude: lat,
    longitude: lon,
    country: "Current Position",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "auto"
  };
}

/**
 * Open-Meteo Forecast API
 */
export async function fetchWeatherData(location: LocationData): Promise<FullWeatherData> {
  const { latitude, longitude } = location;

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'rain',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'uv_index',
      'is_day'
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'uv_index',
      'visibility'
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max'
    ].join(','),
    timezone: location.timezone || 'auto'
  });

  try {
    const response = await fetch(`${FORECAST_BASE_URL}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Open-Meteo API returned status ${response.status}`);
    }

    const data = await response.json();

    const wmo = getWmoCondition(data.current?.weather_code ?? 0);

    const current: CurrentWeatherData = {
      temperature: Math.round(data.current?.temperature_2m ?? 20),
      feelsLike: Math.round(data.current?.apparent_temperature ?? 20),
      humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
      precipitation: data.current?.precipitation ?? 0,
      rain: data.current?.rain ?? 0,
      weatherCode: data.current?.weather_code ?? 0,
      weatherCondition: wmo.label,
      cloudCover: Math.round(data.current?.cloud_cover ?? 10),
      pressure: Math.round(data.current?.surface_pressure ?? 1013),
      windSpeed: Math.round(data.current?.wind_speed_10m ?? 12),
      windDirection: Math.round(data.current?.wind_direction_10m ?? 180),
      uvIndex: Number((data.current?.uv_index ?? 3).toFixed(1)),
      visibility: Math.round((data.hourly?.visibility?.[0] ?? 10000) / 1000), // convert m to km
      time: data.current?.time || new Date().toISOString(),
      isDay: data.current?.is_day === 1
    };

    const hourly: HourlyForecastData = {
      time: data.hourly?.time || [],
      temperature: (data.hourly?.temperature_2m || []).map((t: number) => Math.round(t)),
      relativeHumidity: (data.hourly?.relative_humidity_2m || []).map((h: number) => Math.round(h)),
      precipitationProbability: data.hourly?.precipitation_probability || [],
      precipitation: data.hourly?.precipitation || [],
      weatherCode: data.hourly?.weather_code || [],
      cloudCover: data.hourly?.cloud_cover || [],
      windSpeed: (data.hourly?.wind_speed_10m || []).map((w: number) => Math.round(w)),
      uvIndex: (data.hourly?.uv_index || []).map((uv: number) => Number(uv.toFixed(1))),
      visibility: (data.hourly?.visibility || []).map((v: number) => Math.round(v / 1000))
    };

    const daily: DailyForecastData = {
      time: data.daily?.time || [],
      weatherCode: data.daily?.weather_code || [],
      temperatureMax: (data.daily?.temperature_2m_max || []).map((t: number) => Math.round(t)),
      temperatureMin: (data.daily?.temperature_2m_min || []).map((t: number) => Math.round(t)),
      sunrise: data.daily?.sunrise || [],
      sunset: data.daily?.sunset || [],
      precipitationSum: (data.daily?.precipitation_sum || []).map((p: number) => Number(p.toFixed(1))),
      precipitationProbabilityMax: data.daily?.precipitation_probability_max || [],
      windSpeedMax: (data.daily?.wind_speed_10m_max || []).map((w: number) => Math.round(w))
    };

    const fullData: FullWeatherData = {
      location,
      current,
      hourly,
      daily,
      timezone: data.timezone || location.timezone || 'UTC',
      fetchedAt: Date.now(),
      isFallback: false
    };

    // Cache locally for offline availability
    try {
      localStorage.setItem(`weather_cache_${location.id}`, JSON.stringify(fullData));
      localStorage.setItem(`last_location`, JSON.stringify(location));
    } catch {
      // ignore quota errors
    }

    return fullData;
  } catch (err) {
    console.warn("Forecast fetch failed, attempting cache or generating fallback:", err);
    // Check localStorage cache
    try {
      const cached = localStorage.getItem(`weather_cache_${location.id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        parsed.isFallback = true;
        return parsed;
      }
    } catch {
      // ignore
    }

    return createMockFallbackData(location);
  }
}

/**
 * Generate fallback mock weather data if offline or API blocked
 */
export function createMockFallbackData(location: LocationData): FullWeatherData {
  const now = new Date();
  const times24: string[] = [];
  const hourlyTemp: number[] = [];
  const hourlyRainProb: number[] = [];
  const hourlyPrecip: number[] = [];
  const hourlyWmo: number[] = [];
  const hourlyCloud: number[] = [];
  const hourlyWind: number[] = [];
  const hourlyUv: number[] = [];
  const hourlyVis: number[] = [];
  const hourlyHumidity: number[] = [];

  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getTime() + i * 3600000);
    times24.push(d.toISOString().slice(0, 16));
    const sin = Math.sin((i / 24) * Math.PI * 2);
    hourlyTemp.push(Math.round(22 + sin * 6));
    hourlyRainProb.push(Math.round(15 + Math.random() * 30));
    hourlyPrecip.push(Number((Math.random() * 0.5).toFixed(1)));
    hourlyWmo.push(i % 5 === 0 ? 2 : 1);
    hourlyCloud.push(Math.round(20 + Math.random() * 30));
    hourlyWind.push(Math.round(10 + Math.random() * 8));
    hourlyUv.push(i >= 6 && i <= 18 ? Number((sin * 7).toFixed(1)) : 0);
    hourlyVis.push(10);
    hourlyHumidity.push(Math.round(55 + sin * -15));
  }

  const dailyTimes: string[] = [];
  const dailyMax: number[] = [];
  const dailyMin: number[] = [];
  const dailyWmo: number[] = [0, 1, 2, 61, 2, 1, 0];
  const dailyRainSum: number[] = [0, 0, 0.4, 3.2, 0.1, 0, 0];
  const dailyRainProb: number[] = [10, 20, 35, 75, 40, 15, 10];
  const dailyWindMax: number[] = [14, 16, 22, 28, 18, 12, 15];

  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    dailyTimes.push(d.toISOString().slice(0, 10));
    dailyMax.push(Math.round(24 + Math.sin(i) * 3));
    dailyMin.push(Math.round(15 + Math.sin(i) * 2));
  }

  return {
    location,
    current: {
      temperature: 23,
      feelsLike: 24,
      humidity: 58,
      precipitation: 0,
      rain: 0,
      weatherCode: 1,
      weatherCondition: 'Mainly Clear',
      cloudCover: 25,
      pressure: 1014,
      windSpeed: 14,
      windDirection: 210,
      uvIndex: 5.4,
      visibility: 10,
      time: now.toISOString(),
      isDay: true
    },
    hourly: {
      time: times24,
      temperature: hourlyTemp,
      relativeHumidity: hourlyHumidity,
      precipitationProbability: hourlyRainProb,
      precipitation: hourlyPrecip,
      weatherCode: hourlyWmo,
      cloudCover: hourlyCloud,
      windSpeed: hourlyWind,
      uvIndex: hourlyUv,
      visibility: hourlyVis
    },
    daily: {
      time: dailyTimes,
      weatherCode: dailyWmo,
      temperatureMax: dailyMax,
      temperatureMin: dailyMin,
      sunrise: dailyTimes.map(t => `${t}T06:22`),
      sunset: dailyTimes.map(t => `${t}T20:15`),
      precipitationSum: dailyRainSum,
      precipitationProbabilityMax: dailyRainProb,
      windSpeedMax: dailyWindMax
    },
    timezone: location.timezone || 'UTC',
    fetchedAt: Date.now(),
    isFallback: true
  };
}

/**
 * Unit conversion helper functions
 */
export function formatTemp(tempC: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${Math.round((tempC * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatWind(kmh: number, unit: 'kmh' | 'mph' | 'ms'): string {
  if (unit === 'mph') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  if (unit === 'ms') {
    return `${(kmh / 3.6).toFixed(1)} m/s`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatPrecip(mm: number, unit: 'mm' | 'inch'): string {
  if (unit === 'inch') {
    return `${(mm * 0.0393701).toFixed(2)} in`;
  }
  return `${mm.toFixed(1)} mm`;
}
