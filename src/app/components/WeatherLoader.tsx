'use client';

export default function WeatherLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full min-h-[400px]">
      <div className="relative w-24 h-24">
        {/* Sun (Spinning in background) */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-400 rounded-full blur-md opacity-60 animate-pulse"></div>
        <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-400 rounded-full animate-spin-slow shadow-[0_0_40px_rgba(250,204,21,0.6)]">
           {/* Sun rays (optional detail) */}
           <div className="absolute inset-0 m-auto w-10 h-10 bg-yellow-200 rounded-full"></div>
        </div>

        {/* Cloud (Floating in foreground) */}
        <div className="absolute bottom-2 left-0 animate-float z-10">
           <div className="relative">
             <div className="w-16 h-16 bg-white dark:bg-slate-200 rounded-full absolute top-0 left-0"></div>
             <div className="w-12 h-12 bg-white dark:bg-slate-200 rounded-full absolute top-6 -left-6"></div>
             <div className="w-24 h-10 bg-white dark:bg-slate-200 rounded-full absolute bottom-0 -left-6"></div>
           </div>
        </div>
      </div>
      
      <p className="mt-8 text-slate-400 dark:text-slate-500 font-medium animate-pulse tracking-widest text-sm uppercase">
        Checking Forecast...
      </p>
    </div>
  );
}