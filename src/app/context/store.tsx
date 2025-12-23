'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Units = 'metric' | 'imperial';
type Theme = 'light' | 'dark';

interface GlobalState {
  units: Units;
  setUnits: (units: Units) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const GlobalContext = createContext<GlobalState>({} as GlobalState);

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
  const [units, setUnits] = useState<Units>('metric');
  const [theme, setTheme] = useState<Theme>('dark');

  // Load settings from localStorage on startup
  useEffect(() => {
    const savedUnits = localStorage.getItem('units') as Units;
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedUnits) setUnits(savedUnits);
    if (savedTheme) setTheme(savedTheme);
  }, []);

  // Apply theme class to html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Save units to localStorage
  useEffect(() => {
    localStorage.setItem('units', units);
  }, [units]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <GlobalContext.Provider value={{ units, setUnits, theme, toggleTheme }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => useContext(GlobalContext);