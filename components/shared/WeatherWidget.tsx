'use client';

import React, { useState, useEffect } from 'react';

/**
 * [WeatherWidget] — Live Sahiwal Weather Widget
 * Fetches data from Open-Meteo API (Latitude: 30.66, Longitude: 73.10)
 */
export default function WeatherWidget() {
  const [weather, setWeather] = useState<{ temp: number; icon: string; label: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=30.6664&longitude=73.1024&current=temperature_2m,weather_code,is_day');
        const json = await res.json();
        
        if (json.current) {
          const code = json.current.weather_code;
          const isDay = json.current.is_day;
          
          let icon = isDay ? 'wb_sunny' : 'nightlight_round';
          let label = 'Clear';

          if (code >= 1 && code <= 3) { 
            icon = isDay ? 'partly_cloudy_day' : 'nights_stay'; 
            label = 'Partly Cloudy'; 
          }
          else if (code >= 45 && code <= 48) { icon = 'foggy'; label = 'Fog'; }
          else if (code >= 51 && code <= 67) { icon = 'rainy'; label = 'Rain'; }
          else if (code >= 71 && code <= 77) { icon = 'weather_snowy'; label = 'Snow'; }
          else if (code >= 80 && code <= 82) { icon = 'rainy_heavy'; label = 'Heavy Rain'; }
          else if (code >= 95 && code <= 99) { icon = 'thunderstorm'; label = 'Thunderstorm'; }

          setWeather({ temp: Math.round(json.current.temperature_2m), icon, label });
        }
      } catch (err) {
        console.error('Error fetching weather:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
    // Refresh every 30 mins
    const timer = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <div className="text-xs opacity-50 font-english animate-pulse text-white">Loading weather...</div>;
  if (!weather) return null;

  return (
    <div className="flex items-center gap-3 bg-white/10 px-4 py-1.5 rounded-sm border border-white/20 shadow-sm transition-all hover:bg-white/30 group" dir="ltr">
      <div className="flex flex-col items-center">
        <span className="material-symbols-outlined text-[26px] text-[#ebb314] group-hover:scale-110 transition-transform">{weather.icon}</span>
      </div>
      <div className="h-8 w-px bg-white/30" />
      <div className="flex flex-col">
        <span className="font-english font-black text-white text-[19px] leading-none mb-1">{weather.temp}°C</span>
        <span className="font-english text-[13px] text-[#ebb314] font-bold transition-colors">{weather.label}</span>
      </div>
    </div>
  );
}
