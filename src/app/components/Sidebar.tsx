'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiMapPin, FiTrash2, FiX } from 'react-icons/fi'; // Added FiX for close button
import { RiFahrenheitFill, RiCelsiusFill } from "react-icons/ri";
import { BiSolidSun, BiSolidMoon } from "react-icons/bi";
import { TiWeatherPartlySunny } from "react-icons/ti";
import { supabase } from '../lib/supabase';
import { useGlobalContext } from '../context/store';
import { cn } from '../lib/utils';

interface SavedCity {
  id: number;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  currentTemp?: number;
}

interface Props {
  currentLocation: { name: string, lat: number, lon: number };
  onCitySelect: (city: { name: string, lat: number, lon: number }) => void;
  onSaveCurrentCity: () => void;
  
  // New props for handling mobile state
  isOpen: boolean; 
  onClose: () => void;
}

export default function Sidebar({ currentLocation, onCitySelect, onSaveCurrentCity, isOpen, onClose }: Props) {
  const [savedCities, setSavedCities] = useState<SavedCity[]>([]);
  const { units, setUnits, theme, toggleTheme } = useGlobalContext();

  // ... (Keep fetchSavedCities and useEffect exactly the same as before) ...
  const fetchSavedCities = async () => {
    const { data } = await supabase.from('saved_cities').select('*').order('created_at', { ascending: false });
    if (data) {
      const citiesWithTemp = await Promise.all(data.map(async (city) => {
        const unitParam = units === 'imperial' ? '&temperature_unit=fahrenheit' : '';
        try {
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m${unitParam}`);
          const weatherData = await res.json();
          return { ...city, currentTemp: weatherData.current.temperature_2m };
        } catch (e) { return city; }
      }));
      setSavedCities(citiesWithTemp);
    }
  };
  useEffect(() => { fetchSavedCities(); }, [units]);
  // ... (End of fetchSavedCities) ...

  const deleteCity = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const { error } = await supabase.from('saved_cities').delete().eq('id', id);
    if (!error) fetchSavedCities();
  };

  const isCurrentCitySaved = savedCities.some(city => city.name === currentLocation.name.split(',')[0]);

  return (
    <>
      {/* Mobile Backdrop (Click to close) */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <div className={cn(
        "fixed md:relative inset-y-0 left-0 z-50 w-80 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between h-full border-r border-slate-200 dark:border-slate-800 shadow-xl transition-transform duration-300 ease-in-out transform",
        // Logic: On mobile, slide in if open, slide out if closed. On Desktop, always show (translate-x-0)
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        
        {/* Mobile Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 md:hidden"
        >
          <FiX size={24} />
        </button>

        {/* ... The rest of your JSX (Brand, Lists, Settings) remains EXACTLY the same ... */}
        <div>
           {/* Brand */}
           <div className="flex items-center gap-3 mb-10">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center">
              <TiWeatherPartlySunny className="text-white" size={28} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">WeatherApp</h1>
          </div>

          {/* Saved Cities & Settings Code ... (Paste the rest of your original sidebar code here) */}
           <div>
          <div className="flex justify-between items-center mb-4 px-1">
            <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">Saved Locations</h2>
             {!isCurrentCitySaved && currentLocation.name !== 'Detecting Location...' && (
               <button onClick={onSaveCurrentCity} className="hover:bg-blue-50 text-blue-600 dark:text-blue-400 p-1.5 rounded-lg transition-colors" title="Save City">
                 <FiPlus size={18} />
               </button>
            )}
          </div>
          
          <div className="space-y-3">
            <div 
              onClick={() => { onCitySelect(currentLocation); onClose(); }} // Added onClose() here for mobile
              className="group flex justify-between items-center p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl cursor-pointer shadow-lg shadow-blue-500/30 ring-1 ring-blue-400/20"
            >
              <div className="flex items-center gap-3">
                <FiMapPin size={20} className="opacity-75" />
                <div>
                  <p className="font-bold text-sm">{currentLocation.name.split(',')[0]}</p>
                  <p className="text-[10px] opacity-80 uppercase tracking-wide">Current</p>
                </div>
              </div>
            </div>

            {savedCities.map((city) => (
              <div 
                key={city.id}
                onClick={() => { 
                    onCitySelect({ name: `${city.name}, ${city.country}`, lat: city.latitude, lon: city.longitude });
                    onClose(); // Added onClose() here too
                }}
                className="group flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
              >
                <div className="flex flex-col">
                   <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{city.name}</p>
                   <p className="text-xs text-slate-400">{city.country}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {city.currentTemp ? `${Math.round(city.currentTemp)}°` : '--'}
                  </span>
                  <button onClick={(e) => deleteCity(city.id, e)} className="text-slate-300 hover:text-red-500 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                    <FiTrash2 size={16}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase mb-4 px-1">Settings</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <RiCelsiusFill /> Units
            </span>
            <div className="flex bg-white dark:bg-slate-900 p-1 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
              <button onClick={() => setUnits('metric')} className={cn("p-1.5 rounded-md text-xs font-bold transition-all", units === 'metric' ? "bg-slate-100 dark:bg-slate-700 text-blue-600" : "text-slate-400")}>°C</button>
              <button onClick={() => setUnits('imperial')} className={cn("p-1.5 rounded-md text-xs font-bold transition-all", units === 'imperial' ? "bg-slate-100 dark:bg-slate-700 text-blue-600" : "text-slate-400")}>°F</button>
            </div>
          </div>

          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
             <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
               {theme === 'dark' ? <BiSolidMoon /> : <BiSolidSun />} Theme
             </span>
             <button onClick={toggleTheme} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 rounded-full w-12 flex items-center relative shadow-inner">
                <div className={cn("w-5 h-5 bg-blue-500 rounded-full shadow-sm transform transition-transform duration-300", theme === 'dark' ? 'translate-x-6' : 'translate-x-0')}></div>
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}