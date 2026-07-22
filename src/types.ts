export type TempUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'mph' | 'ms';
export type PrecipUnit = 'mm' | 'inch';

export interface UnitPreferences {
  temp: TempUnit;
  wind: WindUnit;
  precip: PrecipUnit;
}

export interface LocationData {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  precipitation: number;
  rain: number;
  weatherCode: number;
  weatherCondition: string;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  uvIndex: number;
  visibility: number;
  time: string;
  isDay: boolean;
}

export interface HourlyForecastData {
  time: string[];
  temperature: number[];
  relativeHumidity: number[];
  precipitationProbability: number[];
  precipitation: number[];
  weatherCode: number[];
  cloudCover: number[];
  windSpeed: number[];
  uvIndex: number[];
  visibility: number[];
}

export interface DailyForecastData {
  time: string[];
  weatherCode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
  sunrise: string[];
  sunset: string[];
  precipitationSum: number[];
  precipitationProbabilityMax: number[];
  windSpeedMax: number[];
}

export interface FullWeatherData {
  location: LocationData;
  current: CurrentWeatherData;
  hourly: HourlyForecastData;
  daily: DailyForecastData;
  timezone: string;
  fetchedAt: number;
  isFallback?: boolean;
}

export type WeatherCategory = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface WmoCondition {
  code: number;
  label: string;
  description: string;
  iconName: string;
  category: WeatherCategory;
  bgGradientLight: string;
  bgGradientDark: string;
}

export interface AiWeatherInsights {
  summary: string;
  highlights: string[];
  clothing: string;
  travel: string;
  activities: {
    running: string;
    cycling: string;
    gardening: string;
    laundry: string;
  };
  healthAlerts: string[];
  timeOfDayAdvice: {
    morning: string;
    afternoon: string;
    evening: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
