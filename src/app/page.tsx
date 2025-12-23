'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import WeatherLoader from './components/WeatherLoader'; 
import { WeatherData, getWeatherData } from './lib/weather';
import { useGlobalContext } from './context/store';
import { supabase } from './lib/supabase';

// Dynamically import the map to prevent "window is not defined" error
const WeatherMap = dynamic(() => import('./components/WeatherMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
});

export default function Home() {
  const { units } = useGlobalContext();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // State for location
  const [activeLocation, setActiveLocation] = useState<{ name: string, lat: number, lon: number } | null>(null);
  const [userLocation, setUserLocation] = useState<{ name: string, lat: number, lon: number } | null>(null);

  // 1. Initial Load: Get User's Physical Location
  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      // Fallback
      setActiveLocation({ name: 'London, UK', lat: 51.5074, lon: -0.1278 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = { 
          name: 'Your Location', 
          lat: position.coords.latitude, 
          lon: position.coords.longitude 
        };
        setUserLocation(loc);
        setActiveLocation(loc);
      },
      (err) => {
        setError('Unable to retrieve location. Please search for a city.');
        setActiveLocation({ name: 'London, UK', lat: 51.5074, lon: -0.1278 });
      }
    );
  }, []);

  // 2. Fetch weather whenever active location or units change
  useEffect(() => {
    if (!activeLocation) return;
    
    const fetch = async () => {
      setLoading(true);
      try {
        const data = await getWeatherData(activeLocation.lat, activeLocation.lon, units);
        setWeatherData(data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch weather data.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [activeLocation, units]);

  // Handler for search bar
  const handleSearch = async (query: string) => {
    setLoading(true);
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();
      
      if (!geoData.results?.length) throw new Error('City not found');
      
      const { latitude, longitude, name, country } = geoData.results[0];
      setActiveLocation({ name: `${name}, ${country}`, lat: latitude, lon: longitude });
      setIsSidebarOpen(false); // Close sidebar on mobile after search
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Handler for saving the active city
  const handleSaveCity = async () => {
    if (!activeLocation || activeLocation.name === 'Your Location') return;
    
    const { error } = await supabase.from('saved_cities').insert({
      name: activeLocation.name.split(',')[0],
      country: activeLocation.name.split(',')[1]?.trim() || '',
      latitude: activeLocation.lat,
      longitude: activeLocation.lon
    });

    if (error) {
      alert('Error saving city');
    } else {
      window.location.reload(); 
    }
  };

  // --- FULL SCREEN LOADER (On Initial Refresh) ---
  if (!activeLocation) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100 dark:bg-slate-950">
        <WeatherLoader />
      </div>
    );
  }

  return (
    <main className="flex h-screen max-h-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      
      {/* Sidebar with Mobile Controls */}
      <Sidebar 
        currentLocation={userLocation || {name: 'Detecting...', lat:0, lon:0}} 
        onCitySelect={setActiveLocation} 
        onSaveCurrentCity={handleSaveCity}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto px-4 py-4 md:px-10 md:py-6 scrollbar-hide">
        
        {/* Topbar with Mobile Menu Trigger */}
        <Topbar 
          onSearch={handleSearch} 
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        {error && <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6">{error}</div>}
        
        {/* --- IN-DASHBOARD LOADER (On Search) --- */}
        {loading || !weatherData ? (
           <WeatherLoader />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            
            {/* Top Row: Current Weather + Forecast */}
            <div className="lg:col-span-1 min-h-[400px]">
              <CurrentWeather data={weatherData} city={activeLocation.name.split(',')[0]} />
            </div>
            <div className="lg:col-span-2 min-h-[400px]">
              <Forecast data={weatherData} />
            </div>

            {/* Bottom Row: Map */}
            <div className="lg:col-span-3 h-[350px]">
               <WeatherMap lat={activeLocation.lat} lon={activeLocation.lon} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}