'use client';
import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { FiMaximize, FiMinimize } from 'react-icons/fi';
import L from 'leaflet';
import dayjs from 'dayjs';
import { cn } from '../lib/utils'; // Ensure you have this utility from earlier steps

// --- Fix for default Leaflet marker icon ---
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Props {
  lat: number;
  lon: number;
}

// Helper to recenter map when coords change
function RecenterAutomatically({ lat, lon }: Props) {
  const map = useMap();
  map.setView([lat, lon], map.getZoom());
  return null;
}

export default function WeatherMap({ lat, lon }: Props) {
  const [isFullScreen, setIsFullScreen] = useState(false);

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  return (
    <div 
      className={cn(
        "bg-white dark:bg-slate-800 p-6 rounded-3xl transition-all duration-300 ease-in-out shadow-sm border border-slate-100 dark:border-none",
        isFullScreen 
          ? "fixed inset-0 z-[100] m-0 h-screen w-screen rounded-none flex flex-col" 
          : "h-full relative overflow-hidden flex flex-col"
      )}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4 z-10 relative shrink-0">
        <h3 className="text-xl font-bold dark:text-white flex items-center">
          <span className="w-3 h-3 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
          Precipitation Radar
        </h3>
        <button 
          onClick={toggleFullScreen}
          className="text-sm text-blue-500 flex items-center hover:bg-blue-50 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors font-medium"
        >
          {isFullScreen ? (
            <>Close Map <FiMinimize className="ml-2" /></>
          ) : (
            <>Full Map <FiMaximize className="ml-2" /></>
          )}
        </button>
      </div>

      {/* Map Container */}
      <div className="flex-1 rounded-2xl overflow-hidden relative z-0 w-full min-h-[300px]">
        {/* KEY PROP TRICK: 
           Changing the 'key' forces React to destroy and recreate the map when size changes.
           This prevents the "gray tiles" bug where the map doesn't know it grew bigger.
        */}
        <MapContainer 
          key={isFullScreen ? 'full-screen-map' : 'regular-map'}
          center={[lat, lon]} 
          zoom={8} 
          scrollWheelZoom={true} 
          className="h-full w-full" 
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {/* Add your OpenWeatherMap API Key here if you have one */}
          <TileLayer
            url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${process.env.NEXT_PUBLIC_OPENWEATHER_KEY}`}
            opacity={0.7}
           />
          <Marker position={[lat, lon]} />
          <RecenterAutomatically lat={lat} lon={lon} />
        </MapContainer>
        
        {/* Timestamp Overlay */}
        <div className="absolute bottom-4 left-4 bg-slate-900/80 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-md z-[1000] border border-white/10 shadow-lg">
           Updated {dayjs().format('h:mm A')}
        </div>
      </div>
    </div>
  );
}