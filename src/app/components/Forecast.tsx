'use client';
import { useState } from 'react';
import { WeatherData, getWeatherIcon } from '../lib/weather';
import { cn } from '../lib/utils';
import dayjs from 'dayjs';

interface Props { data: WeatherData; }
type Tab = 'hourly' | 'daily';

export default function Forecast({ data }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('hourly');
  const { hourly, daily } = data;
  const currentHourIndex = hourly.time.findIndex(time => dayjs(time).isAfter(dayjs().subtract(1, 'hour')));
  const next24Hours = hourly.time.slice(currentHourIndex, currentHourIndex + 24);

  return (
    // Changed bg-white to shadow-sm and added border for better light mode definition
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl h-full shadow-sm border border-slate-100 dark:border-none flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Forecast</h3>
        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex font-medium text-sm">
          <button onClick={() => setActiveTab('hourly')} className={cn("px-4 py-1.5 rounded-lg transition-all text-sm", activeTab === 'hourly' ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white font-bold" : "text-slate-500 dark:text-slate-400 hover:text-slate-700")}>Hourly</button>
          <button onClick={() => setActiveTab('daily')} className={cn("px-4 py-1.5 rounded-lg transition-all text-sm", activeTab === 'daily' ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white font-bold" : "text-slate-500 dark:text-slate-400 hover:text-slate-700")}>Daily</button>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-hide w-full">
        {activeTab === 'hourly' ? (
          next24Hours.map((time, i) => {
            const index = currentHourIndex + i;
            const isNow = i === 0;
            return (
              <div key={time} className={cn(
                "flex flex-col items-center min-w-[90px] p-4 rounded-2xl transition-all border",
                // Light mode: Slate-50 background for items. Dark mode: Slate-800.
                isNow 
                  ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/30" 
                  : "bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}>
                <p className="text-xs font-semibold mb-2 opacity-80">{isNow ? 'Now' : dayjs(time).format('h A')}</p>
                <span className="text-3xl mb-3 drop-shadow-sm">{getWeatherIcon(hourly.weather_code[index])}</span>
                <p className="text-lg font-bold mb-1">{Math.round(hourly.temp[index])}°</p>
                {hourly.pop[index] > 0 && (
                   <p className="text-[10px] font-bold text-blue-400 dark:text-blue-300">{hourly.pop[index]}% Rain</p>
                )}
              </div>
            );
          })
        ) : (
          daily.time.map((time, i) => (
            <div key={time} className="flex flex-col items-center min-w-[90px] p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <p className="text-xs font-bold mb-2 uppercase text-slate-400">{dayjs(time).format('ddd')}</p>
              <span className="text-3xl mb-3">{getWeatherIcon(daily.weather_code[i])}</span>
               <p className="text-lg font-bold text-slate-800 dark:text-white">{Math.round(daily.temp_max[i])}°</p>
               <p className="text-sm font-medium text-slate-400">{Math.round(daily.temp_min[i])}°</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}