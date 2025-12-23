export interface WeatherData {
  current: {
    temp: number;
    feels_like: number;
    weather_code: number;
    time: string;
  };
  hourly: {
    time: string[];
    temp: number[];
    weather_code: number[];
    pop: number[]; // Probability of Precipitation
  };
  daily: {
    time: string[];
    temp_max: number[];
    temp_min: number[];
    weather_code: number[];
  };
}

export const getWeatherIcon = (code: number) => {
  // Simple mapping, can be replaced with actual icon components later
  if (code === 0) return '☀️';
  if (code >= 1 && code <= 3) return '⛅';
  if (code >= 45 && code <= 48) return '🌫️';
  if (code >= 51 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 95) return '⛈️';
  return '🌥️';
};

export const getWeatherDescription = (code: number) => {
  if (code === 0) return 'Clear Sky';
  if (code >= 1 && code <= 3) return 'Partly Cloudy';
  if (code >= 45 && code <= 48) return 'Foggy';
  if (code >= 51 && code <= 67) return 'Rainy';
  if (code >= 71 && code <= 77) return 'Snowy';
  if (code >= 95) return 'Thunderstorm';
  return 'Overcast';
};

export async function getWeatherData(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<WeatherData> {
  const unitParam = units === 'imperial' ? '&temperature_unit=fahrenheit' : '';
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,apparent_temperature&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto${unitParam}`
  );
  const data = await res.json();

  return {
    current: {
      temp: data.current.temperature_2m,
      feels_like: data.current.apparent_temperature,
      weather_code: data.current.weather_code,
      time: data.current.time,
    },
    hourly: {
      time: data.hourly.time,
      temp: data.hourly.temperature_2m,
      weather_code: data.hourly.weather_code,
      pop: data.hourly.precipitation_probability,
    },
    daily: {
      time: data.daily.time,
      temp_max: data.daily.temperature_2m_max,
      temp_min: data.daily.temperature_2m_min,
      weather_code: data.daily.weather_code,
    },
  };
}