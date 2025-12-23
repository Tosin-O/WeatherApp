'use client';
import { WeatherData, getWeatherIcon, getWeatherDescription } from '../lib/weather';
import { useGlobalContext } from '../context/store';
import dayjs from 'dayjs';

interface Props {
  data: WeatherData;
  city: string;
}

export default function CurrentWeather({ data, city }: Props) {
  const { units } = useGlobalContext();
  const { current, daily } = data;
  const tempUnit = units === 'metric' ? '°C' : '°F';

  return (
    <div className="bg-blue-600 dark:bg-slate-800 p-8 rounded-3xl text-white flex flex-col justify-between h-full relative overflow-hidden">
        {/* Background glow effect */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-400 dark:bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-blob"></div>
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-cyan-400 dark:bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-10 animate-blob animation-delay-2000"></div>
      
      <div className="relative z-10">
        <h2 className="text-3xl font-bold">{city}</h2>
        <p className="text-blue-100 dark:text-slate-300">
          {dayjs(current.time).format('dddd, h:mm A')}
        </p>
      </div>

      <div className="flex flex-col items-center relative z-10 my-8">
        <span className="text-8xl mb-4 filter drop-shadow-lg">
          {getWeatherIcon(current.weather_code)}
        </span>
        <h1 className="text-7xl font-bold">
          {Math.round(current.temp)}°
        </h1>
        <p className="text-xl font-medium text-blue-100 dark:text-slate-300">
          {getWeatherDescription(current.weather_code)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center relative z-10">
        <div className="bg-blue-700/50 dark:bg-slate-700/50 p-4 rounded-xl backdrop-blur-sm">
          <p className="text-blue-200 dark:text-slate-400 text-sm mb-1">High / Low</p>
          <p className="text-lg font-semibold">
            {Math.round(daily.temp_max[0])}° / {Math.round(daily.temp_min[0])}°
          </p>
        </div>
        <div className="bg-blue-700/50 dark:bg-slate-700/50 p-4 rounded-xl backdrop-blur-sm">
          <p className="text-blue-200 dark:text-slate-400 text-sm mb-1">Feels Like</p>
          <p className="text-lg font-semibold">
            {Math.round(current.feels_like)}°
          </p>
        </div>
      </div>
    </div>
  );
}