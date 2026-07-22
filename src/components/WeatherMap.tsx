import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Layers, Maximize2, Minimize2, Cloud, Sun, Droplets, Wind, Compass } from 'lucide-react';
import L from 'leaflet';
import { LocationData, FullWeatherData, UnitPreferences } from '../types';
import { formatTemp } from '../services/weatherApi';

interface WeatherMapProps {
  location: LocationData;
  weather: FullWeatherData;
  unitPreferences: UnitPreferences;
}

export const WeatherMap: React.FC<WeatherMapProps> = ({ location, weather, unitPreferences }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  
  const [mapLayer, setMapLayer] = useState<'standard' | 'satellite' | 'dark'>('dark');
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'precipitation' | 'clouds' | 'wind' | 'temp'>('none');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Initialize and update map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create map if it doesn't exist
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 10,
        zoomControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    map.setView([location.latitude, location.longitude], 10);

    // Clear old tile layers
    map.eachLayer((l) => {
      if (l instanceof L.TileLayer) {
        map.removeLayer(l);
      }
    });

    // Base Tile URL based on selected theme
    let tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'; // dark
    let attribution = '&copy; OpenStreetMap &copy; CARTO';

    if (mapLayer === 'standard') {
      tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    } else if (mapLayer === 'satellite') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri';
    }

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 18,
      subdomains: 'abcd'
    }).addTo(map);

    // Weather Overlays (Open-Meteo or RainViewer tiles)
    if (activeOverlay === 'precipitation') {
      L.tileLayer('https://tile.rainviewer.com/v2/radar/nowcast/256/{z}/{x}/{y}/2/1_1.png', {
        opacity: 0.6,
        attribution: 'Radar &copy; RainViewer'
      }).addTo(map);
    } else if (activeOverlay === 'clouds') {
      L.tileLayer('https://{s}.sat.owm.io/sql/{z}/{x}/{y}.png', {
        opacity: 0.5,
        subdomains: '1234'
      }).addTo(map);
    }

    // Custom Icon for Location Marker
    if (markerRef.current) {
      map.removeLayer(markerRef.current);
    }

    const customIcon = L.divIcon({
      className: 'custom-weather-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 rounded-full bg-sky-500/30 animate-ping"></div>
          <div class="relative w-10 h-10 rounded-full bg-slate-900 border-2 border-sky-400 text-sky-300 font-bold text-xs flex items-center justify-center shadow-2xl">
            ${formatTemp(weather.current.temperature, unitPreferences.temp)}
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });

    const marker = L.marker([location.latitude, location.longitude], { icon: customIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <strong style="font-size: 14px;">${location.name}</strong><br/>
        <span style="color: #0284c7; font-weight: bold;">${formatTemp(weather.current.temperature, unitPreferences.temp)} - ${weather.current.weatherCondition}</span><br/>
        <small style="color: #64748b;">Wind: ${weather.current.windSpeed} km/h | UV: ${weather.current.uvIndex}</small>
      </div>
    `);

    markerRef.current = marker;

    // Handle resize
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

  }, [location.id, location.latitude, location.longitude, mapLayer, activeOverlay, weather.current.temperature, unitPreferences.temp]);

  return (
    <div className={`rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl backdrop-blur-xl relative overflow-hidden ${isFullscreen ? 'fixed inset-4 z-50 rounded-2xl' : ''}`}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-sky-400 animate-spin-slow" />
          <div>
            <h3 className="text-lg font-bold text-slate-100">Interactive Weather Map</h3>
            <p className="text-xs text-slate-400">Centered on {location.name}, {location.country || ''}</p>
          </div>
        </div>

        {/* Map Control Actions */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Base Layer Toggle */}
          <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setMapLayer('dark')}
              className={`px-2.5 py-1 rounded-lg transition-all ${mapLayer === 'dark' ? 'bg-sky-500 text-white shadow' : 'text-slate-400'}`}
            >
              Dark
            </button>
            <button
              onClick={() => setMapLayer('standard')}
              className={`px-2.5 py-1 rounded-lg transition-all ${mapLayer === 'standard' ? 'bg-sky-500 text-white shadow' : 'text-slate-400'}`}
            >
              Street
            </button>
            <button
              onClick={() => setMapLayer('satellite')}
              className={`px-2.5 py-1 rounded-lg transition-all ${mapLayer === 'satellite' ? 'bg-sky-500 text-white shadow' : 'text-slate-400'}`}
            >
              Satellite
            </button>
          </div>

          {/* Radar Overlay Toggle */}
          <button
            onClick={() => setActiveOverlay(activeOverlay === 'precipitation' ? 'none' : 'precipitation')}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeOverlay === 'precipitation'
                ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-blue-300" />
            <span>Precipitation Radar</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors"
            title="Toggle map fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Map Element */}
      <div className={`w-full rounded-2xl overflow-hidden border border-slate-800 relative z-10 ${isFullscreen ? 'h-[calc(100%-4rem)]' : 'h-80 sm:h-96'}`}>
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Floating Map Info Overlay */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-md border border-slate-800 p-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs">
          <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-100">{location.name}</div>
            <div className="text-slate-400 font-mono text-[11px]">
              Lat: {location.latitude.toFixed(2)}°, Lon: {location.longitude.toFixed(2)}°
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
