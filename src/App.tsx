/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import {
  Search,
  Wind,
  Droplets,
  Cloud,
  Sun,
  Moon,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  AlertTriangle,
  Compass,
  Calendar,
  Clock,
  Thermometer,
  ShieldAlert,
  Info,
  MapPin,
  RefreshCw,
  X,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Map,
  ChevronUp
} from 'lucide-react';

// WMO Weather Interpretation Codes (https://open-meteo.com/en/docs)
interface WeatherCodeDetails {
  label: string;
  gradient: string; // Tailwind gradient classes
  bgCard: string;   // Tailwind background class
  textColor: string;// Tailwind text classes
  icon: any;        // Lucide component
}

const getWeatherDetails = (code: number): WeatherCodeDetails => {
  // Map WMO codes to descriptions, gradients, and icons
  if (code === 0) {
    return {
      label: 'Clear Sky',
      gradient: 'from-amber-400 via-orange-400 to-amber-500',
      bgCard: 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40',
      textColor: 'text-amber-800 dark:text-amber-300',
      icon: Sun
    };
  }
  if ([1, 2, 3].includes(code)) {
    return {
      label: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
      gradient: 'from-sky-400 via-blue-400 to-slate-400',
      bgCard: 'bg-sky-50/70 dark:bg-sky-950/10 border-sky-100 dark:border-sky-900/30',
      textColor: 'text-sky-800 dark:text-sky-300',
      icon: Cloud
    };
  }
  if ([45, 48].includes(code)) {
    return {
      label: 'Foggy / Rime Fog',
      gradient: 'from-slate-400 via-zinc-400 to-slate-500',
      bgCard: 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800',
      textColor: 'text-slate-800 dark:text-slate-300',
      icon: CloudFog
    };
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      label: 'Drizzle',
      gradient: 'from-teal-400 via-cyan-400 to-blue-500',
      bgCard: 'bg-teal-50/70 dark:bg-teal-950/20 border-teal-200 dark:border-teal-900/40',
      textColor: 'text-teal-800 dark:text-teal-300',
      icon: CloudRain
    };
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      label: [65, 82].includes(code) ? 'Heavy Rain' : 'Rainy Showers',
      gradient: 'from-blue-500 via-indigo-500 to-slate-600',
      bgCard: 'bg-blue-50/70 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/40',
      textColor: 'text-blue-800 dark:text-blue-300',
      icon: CloudRain
    };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      label: [75, 86].includes(code) ? 'Heavy Snowfall' : 'Snow Showers',
      gradient: 'from-cyan-300 via-sky-300 to-blue-400',
      bgCard: 'bg-cyan-50/70 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-900/40',
      textColor: 'text-cyan-800 dark:text-cyan-300',
      icon: CloudSnow
    };
  }
  if ([95, 96, 99].includes(code)) {
    return {
      label: 'Severe Thunderstorm',
      gradient: 'from-indigo-600 via-purple-700 to-slate-900',
      bgCard: 'bg-purple-50/70 dark:bg-purple-950/25 border-purple-200 dark:border-purple-900/40',
      textColor: 'text-purple-800 dark:text-purple-300',
      icon: CloudLightning
    };
  }

  // Fallback
  return {
    label: 'Atmospheric Variance',
    gradient: 'from-slate-400 to-slate-600',
    bgCard: 'bg-slate-50/70 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800',
    textColor: 'text-slate-800 dark:text-slate-300',
    icon: HelpCircle
  };
};

interface ForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
}

interface CurrentWeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  cityName: string;
  country: string;
  latitude: number;
  longitude: number;
  elevation: number;
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCelsius, setIsCelsius] = useState<boolean>(true);
  const [currentWeather, setCurrentWeather] = useState<CurrentWeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('dark');

  // Preset core business operations hubs
  const presetHubs = [
    { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060 },
    { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503 },
    { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093 },
    { name: 'Frankfurt', country: 'Germany', lat: 50.1109, lon: 8.6821 },
    { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198 }
  ];

  // Initialize with a default city and load search history
  useEffect(() => {
    // Default search on load: New York
    fetchWeatherByCoordinates(40.7128, -74.0060, 'New York', 'United States');
    
    // Load search history from local storage
    const stored = localStorage.getItem('weather_recent_searches');
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (e) {
        // ignore malformed history
      }
    }
  }, []);

  // Fetch coordinates using Open-Meteo Geocoding API
  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl);
      
      if (!geoRes.ok) {
        throw new Error('Geocoding service unavailable. Please check your network connection.');
      }

      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`Location "${trimmed}" not found. Please verify the spelling or try another city.`);
      }

      const firstResult = geoData.results[0];
      const { latitude, longitude, name, country } = firstResult;
      
      await fetchWeatherByCoordinates(latitude, longitude, name, country || 'Global');

      // Update recent searches
      const updatedHistory = [name, ...recentSearches.filter(s => s.toLowerCase() !== name.toLowerCase())].slice(0, 5);
      setRecentSearches(updatedHistory);
      localStorage.setItem('weather_recent_searches', JSON.stringify(updatedHistory));
      setSearchQuery('');
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred during search.');
    } finally {
      setLoading(false);
    }
  };

  // Main Weather Core Query
  const fetchWeatherByCoordinates = async (lat: number, lon: number, cityName: string, country: string) => {
    setLoading(true);
    setError(null);
    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(weatherUrl);

      if (!res.ok) {
        throw new Error('Forecast service rejected query. Try again in a few moments.');
      }

      const data = await res.json();
      
      if (!data.current || !data.daily) {
        throw new Error('Received incomplete weather payload from Open-Meteo API.');
      }

      // Map current weather
      setCurrentWeather({
        temperature: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        windSpeed: data.current.wind_speed_10m,
        weatherCode: data.current.weather_code,
        cityName,
        country,
        latitude: lat,
        longitude: lon,
        elevation: data.elevation || 0
      });

      // Map 7-Day Forecast
      const dailyDays: ForecastDay[] = [];
      const times = data.daily.time || [];
      const codes = data.daily.weather_code || [];
      const maxes = data.daily.temperature_2m_max || [];
      const mines = data.daily.temperature_2m_min || [];

      for (let i = 0; i < Math.min(times.length, 7); i++) {
        const dateObj = new Date(times[i] + 'T00:00:00');
        const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        const dateLabel = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        dailyDays.push({
          date: dateLabel,
          dayName: dayLabel,
          tempMax: maxes[i],
          tempMin: mines[i],
          weatherCode: codes[i]
        });
      }

      setForecast(dailyDays);
    } catch (err: any) {
      setError(err?.message || 'Failed to sync location meteorological variables.');
    } finally {
      setLoading(false);
    }
  };

  // Clean local search history
  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem('weather_recent_searches');
  };

  // Convert unit helpers
  const formatTemp = (celsius: number) => {
    if (isCelsius) {
      return `${Math.round(celsius)}°C`;
    }
    const fahr = (celsius * 9) / 5 + 32;
    return `${Math.round(fahr)}°F`;
  };

  const formatWind = (kmh: number) => {
    if (isCelsius) {
      return `${Math.round(kmh)} km/h`;
    }
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  };

  // DYNAMIC RULE-BASED ADVISORY ENGINE
  const getOperationalAdvice = () => {
    if (!currentWeather) return [];

    const recommendations: {
      id: string;
      title: string;
      text: string;
      severity: 'high' | 'medium' | 'low';
      category: 'Logistics' | 'Safety' | 'Facilities' | 'Field Operations';
    }[] = [];

    const temp = currentWeather.temperature;
    const humidity = currentWeather.humidity;
    const wind = currentWeather.windSpeed;
    const code = currentWeather.weatherCode;

    // 1. Weather code alerts
    if ([95, 96, 99].includes(code)) {
      recommendations.push({
        id: 'storm-halt',
        title: 'Severe Lightning & Thunderstorm Ground Halt',
        text: 'CRITICAL WARNING: Suspend all external operations, crane handling, scaffolding structures, and outdoor cargo transfers immediately. Move all field crews to certified lightning shelters.',
        severity: 'high',
        category: 'Safety'
      });
    } else if ([65, 82, 75, 86].includes(code)) {
      recommendations.push({
        id: 'heavy-precip',
        title: 'High Precipitation Operations Protocol',
        text: 'Heavy rain/snow falling. Implement 25% speed caps on-site for transport. Direct facility crews to inspect external roof drainage systems and secure exposed electronics.',
        severity: 'high',
        category: 'Facilities'
      });
    } else if ([51, 53, 55, 61, 63, 71, 73, 80, 81, 85].includes(code)) {
      recommendations.push({
        id: 'light-precip',
        title: 'Slippery Surfaces & Reduced Traction Warning',
        text: 'Light precipitation detected. Advise logistics dispatchers to update driver transit schedules and increase safe braking margin guidelines.',
        severity: 'medium',
        category: 'Logistics'
      });
    } else if ([45, 48].includes(code)) {
      recommendations.push({
        id: 'fog-caution',
        title: 'Fog Low Visibility Advisory',
        text: 'Significant atmospheric fog. Require field crew workers to activate full-intensity high-visibility gear. Activate on-site high-beam vehicle beacons.',
        severity: 'medium',
        category: 'Field Operations'
      });
    }

    // 2. Wind limits
    if (wind > 40) {
      recommendations.push({
        id: 'wind-gale',
        title: 'Gale Advisory: High-Altitude Hold',
        text: 'Wind velocity exceeds 40 km/h. High risk of tipping and structural draft loads. Immediate cease order for high-elevation painting, roofing, or crane deployment.',
        severity: 'high',
        category: 'Safety'
      });
    } else if (wind >= 20 && wind <= 40) {
      recommendations.push({
        id: 'wind-breeze',
        title: 'Moderate Wind Anchoring Protocol',
        text: 'Steady breezes up to 40 km/h. Inspect external canvas covers, construction sheets, and light utility materials. Anchor or move them inside.',
        severity: 'medium',
        category: 'Logistics'
      });
    } else {
      recommendations.push({
        id: 'wind-optimal',
        title: 'Optimal Wind Profile',
        text: 'Calm winds. Highly favorable for precise external scaffolding assembly, high-altitude installations, and aerial drone mapping surveys.',
        severity: 'low',
        category: 'Field Operations'
      });
    }

    // 3. Temperature advisories
    if (temp >= 35) {
      recommendations.push({
        id: 'temp-heatstroke',
        title: 'Extreme Heat Index Action Required',
        text: 'Danger level high. Mandate a 15-minute hydration break every hour for outdoor staff. Provide air-conditioned rest containers.',
        severity: 'high',
        category: 'Safety'
      });
    } else if (temp >= 30 && temp < 35) {
      recommendations.push({
        id: 'temp-warm',
        title: 'Thermal Heat Loading Protocol',
        text: 'Elevated temperature limits. Limit heavy physical exertion tasks to early morning or late afternoon schedules if possible.',
        severity: 'medium',
        category: 'Field Operations'
      });
    } else if (temp <= 4) {
      recommendations.push({
        id: 'temp-frost',
        title: 'Frost & Ice Hazard Operations',
        text: 'Sub-freezing thermal indexes. Spray anti-ice salt on critical pedestrian routes and entry doors. Confirm HVAC heating cores are running at nominal pressure.',
        severity: 'high',
        category: 'Facilities'
      });
    } else if (temp > 4 && temp <= 12) {
      recommendations.push({
        id: 'temp-cool',
        title: 'Cool Weather Operations Active',
        text: 'Cool ambient conditions. Ensure on-duty operators have windbreaker and insulating uniform elements available.',
        severity: 'low',
        category: 'Field Operations'
      });
    }

    // 4. Humidity advisories
    if (humidity > 80) {
      recommendations.push({
        id: 'hum-high',
        title: 'High Relative Humidity Moisture Risk',
        text: 'Condensation hazard is elevated. Verify HVAC air dryers and commercial warehouse dehumidification units are set to optimal metrics. Cover sensitive steel raw inventory.',
        severity: 'medium',
        category: 'Facilities'
      });
    } else if (humidity < 30) {
      recommendations.push({
        id: 'hum-dry',
        title: 'Low Relative Humidity Static Advisory',
        text: 'Extremely dry air. Higher potential for static discharge during chemical or electronic assembly. Verify ground wire contacts are secured.',
        severity: 'medium',
        category: 'Safety'
      });
    }

    // Baseline if empty (all parameters are perfect)
    if (recommendations.length === 0) {
      recommendations.push({
        id: 'ideal-baseline',
        title: 'Optimal Green Meteorological Windows',
        text: 'All variables (thermal, humidity, moisture, wind velocity) fall precisely within default optimal tolerances. Fully clear for unrestricted industrial, logistic, and facility operations.',
        severity: 'low',
        category: 'Field Operations'
      });
    }

    return recommendations;
  };

  const adviceList = getOperationalAdvice();
  const currentDetails = currentWeather ? getWeatherDetails(currentWeather.weatherCode) : getWeatherDetails(0);
  const CurrentIcon = currentDetails.icon;

  return (
    <div className={`min-h-screen transition-colors duration-200 ${themeMode === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-850'}`}>
      
      {/* Top Banner & Corporate Header */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md ${themeMode === 'dark' ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-200'} px-6 py-4`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${currentDetails.gradient} text-white shadow-lg`}>
              <CurrentIcon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight" id="app-brand-title">Weather Intelligence App</h1>
              <p className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                <span>Enterprise Meteorological Advisory</span>
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                <span className="font-mono text-[11px]">System: Online</span>
              </p>
            </div>
          </div>

          {/* Configuration and Utility Actions */}
          <div className="flex items-center gap-3">
            {/* Fahrenheit / Celsius Switcher */}
            <div className={`p-1 rounded-lg flex items-center gap-1 border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                onClick={() => setIsCelsius(true)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${isCelsius ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                id="toggle-celsius-btn"
              >
                °C
              </button>
              <button
                onClick={() => setIsCelsius(false)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${!isCelsius ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                id="toggle-fahrenheit-btn"
              >
                °F
              </button>
            </div>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-lg border transition-all ${themeMode === 'dark' ? 'bg-slate-900 border-slate-800 text-yellow-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'}`}
              title="Change Visual Theme"
              id="theme-toggler"
            >
              {themeMode === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Primary Dashboard Container */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Core Control Center Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* LEFT SIDEBAR: Geography, Control searches, recent items */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* SEARCH PORT */}
            <div className={`p-5 rounded-2xl border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3.5 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-teal-500" />
                <span>Geographic Search</span>
              </h3>
              
              <form onSubmit={handleSearchSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter city (e.g. Paris)..."
                    className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold border focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all ${themeMode === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'}`}
                    id="search-input-field"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || !searchQuery.trim()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  id="search-trigger-btn"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span>{loading ? 'Consulting Geocoder...' : 'Locate Location'}</span>
                </button>
              </form>
            </div>

            {/* PRESET WORLD CORPORATE HUBS */}
            <div className={`p-5 rounded-2xl border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3.5 flex items-center gap-1.5">
                <Map className="w-4 h-4 text-indigo-400" />
                <span>Corporate Hubs</span>
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {presetHubs.map((hub) => (
                  <button
                    key={hub.name}
                    onClick={() => {
                      if (!loading) fetchWeatherByCoordinates(hub.lat, hub.lon, hub.name, hub.country);
                    }}
                    disabled={loading}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all hover:scale-[1.02] flex flex-col justify-between ${currentWeather?.cityName.toLowerCase() === hub.name.toLowerCase() ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-md' : themeMode === 'dark' ? 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'}`}
                    id={`hub-selector-${hub.name.toLowerCase()}`}
                  >
                    <span className="truncate">{hub.name}</span>
                    <span className={`text-[9px] block mt-0.5 font-normal ${currentWeather?.cityName.toLowerCase() === hub.name.toLowerCase() ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {hub.country === 'United States' ? 'USA' : hub.country === 'United Kingdom' ? 'UK' : hub.country}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* RECENT SEARCHES PANEL */}
            {recentSearches.length > 0 && (
              <div className={`p-5 rounded-2xl border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Recent Audits</span>
                  </h3>
                  <button
                    onClick={clearHistory}
                    className="text-[10px] font-bold text-rose-500 hover:underline"
                    id="clear-history-btn"
                  >
                    Clear All
                  </button>
                </div>
                <div className="space-y-1.5">
                  {recentSearches.map((name, idx) => (
                    <button
                      key={`${name}-${idx}`}
                      onClick={async () => {
                        if (loading) return;
                        setLoading(true);
                        try {
                          const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
                          const geoRes = await fetch(geoUrl);
                          if (geoRes.ok) {
                            const geoData = await geoRes.json();
                            if (geoData.results && geoData.results.length > 0) {
                              const first = geoData.results[0];
                              fetchWeatherByCoordinates(first.latitude, first.longitude, first.name, first.country || 'Global');
                            }
                          }
                        } catch (e) {
                          // ignore silent errors
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-all ${currentWeather?.cityName.toLowerCase() === name.toLowerCase() ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' : themeMode === 'dark' ? 'bg-slate-950/30 border-slate-850 hover:bg-slate-800 text-slate-300' : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-700'}`}
                      id={`recent-search-${idx}`}
                    >
                      <span className="truncate">{name}</span>
                      <ChevronUp className="w-3.5 h-3.5 rotate-90 opacity-40" />
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT MAIN PANEL: Current, advisory, 7-day forecast */}
          <div className="lg:col-span-3 space-y-8">
            
            {/* ERROR PRESENTATION PORT */}
            {error && (
              <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm flex items-start gap-3 shadow-lg" id="global-error-banner">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-extrabold text-rose-600 dark:text-rose-400">Meteorological Retrieval Interrupted</h4>
                  <p className="text-xs text-rose-700 dark:text-rose-300 font-medium">{error}</p>
                </div>
              </div>
            )}

            {currentWeather ? (
              <>
                {/* 1. CURRENT WEATHER CARD WITH ADAPTIVE GRADIENTS */}
                <div className={`p-6 sm:p-8 rounded-3xl border overflow-hidden relative shadow-xl transition-all ${themeMode === 'dark' ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-100'}`} id="current-weather-main-panel">
                  
                  {/* Subtle color glow based on weather conditions */}
                  <div className={`absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl opacity-20 bg-gradient-to-tr ${currentDetails.gradient}`}></div>

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    
                    {/* Location Name & Temperature Deck */}
                    <div className="space-y-4">
                      
                      {/* Location Tag */}
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-teal-500" />
                        <div>
                          <h2 className="text-2xl font-black tracking-tight" id="location-name">{currentWeather.cityName}</h2>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{currentWeather.country}</p>
                        </div>
                      </div>

                      {/* Giant temperature display */}
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-5xl sm:text-6xl font-black tracking-tighter" id="current-temperature">
                          {formatTemp(currentWeather.temperature)}
                        </span>
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          Real-time Index
                        </span>
                      </div>

                      {/* Code Tag and Elevation */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${currentDetails.bgCard} ${currentDetails.textColor}`} id="weather-condition-tag">
                          <CurrentIcon className="w-3.5 h-3.5" />
                          <span>{currentDetails.label}</span>
                        </span>
                        <span className="text-xs font-semibold text-slate-400 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/40">
                          Elevation: {currentWeather.elevation}m
                        </span>
                      </div>

                    </div>

                    {/* Meteorological secondary parameters */}
                    <div className="grid grid-cols-2 md:flex md:flex-col gap-4 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800/80 pt-5 md:pt-0 md:pl-8 min-w-[180px]">
                      
                      {/* Wind Speed info */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold">
                          <Wind className="w-4 h-4 text-sky-400" />
                          <span>Wind Velocity</span>
                        </div>
                        <p className="text-base font-extrabold tracking-tight" id="current-wind-speed">
                          {formatWind(currentWeather.windSpeed)}
                        </p>
                      </div>

                      {/* Relative Humidity info */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold">
                          <Droplets className="w-4 h-4 text-blue-400" />
                          <span>Rel. Humidity</span>
                        </div>
                        <p className="text-base font-extrabold tracking-tight" id="current-humidity">
                          {currentWeather.humidity}%
                        </p>
                      </div>

                      {/* Coordinates info */}
                      <div className="space-y-0.5 text-[10px] text-slate-400 font-mono mt-1 pt-1 border-t border-slate-100 dark:border-slate-800/40 hidden md:block">
                        <div className="truncate">Lat: {currentWeather.latitude.toFixed(4)}</div>
                        <div className="truncate">Lon: {currentWeather.longitude.toFixed(4)}</div>
                      </div>

                    </div>

                  </div>
                </div>

                {/* 2. DYNAMIC OPERATIONAL ADVICE MODULE */}
                <div className={`p-6 sm:p-8 rounded-3xl border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-100 shadow-sm'}`} id="operational-planning-advisory-panel">
                  
                  {/* Title & Stats */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold tracking-tight">AI & Operational Planning Recommendations</h3>
                        <p className="text-xs text-slate-400 font-medium">Real-time cautionary safety briefs based on meteorological triggers</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 font-bold">Severity Matrix:</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/10 text-rose-500">High Risk</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/10 text-amber-500">Caution</span>
                    </div>
                  </div>

                  {/* Recommendation list */}
                  <div className="space-y-4">
                    {adviceList.map((adv) => {
                      const isHigh = adv.severity === 'high';
                      const isMedium = adv.severity === 'medium';
                      
                      const cardBorder = isHigh 
                        ? 'border-rose-500/20 bg-rose-500/5' 
                        : isMedium 
                          ? 'border-amber-500/20 bg-amber-500/5' 
                          : 'border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50';

                      const textLabel = isHigh 
                        ? 'text-rose-500' 
                        : isMedium 
                          ? 'text-amber-500' 
                          : 'text-teal-500';

                      return (
                        <div
                          key={adv.id}
                          className={`p-4 rounded-2xl border transition-all hover:scale-[1.005] flex gap-3.5 ${cardBorder}`}
                          id={`advice-item-${adv.id}`}
                        >
                          <div className="mt-0.5 flex-shrink-0">
                            {isHigh ? (
                              <ShieldAlert className={`w-5 h-5 ${textLabel}`} />
                            ) : isMedium ? (
                              <AlertTriangle className={`w-5 h-5 ${textLabel}`} />
                            ) : (
                              <CheckCircle className={`w-5 h-5 ${textLabel}`} />
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-extrabold tracking-tight">{adv.title}</h4>
                              <span className="px-2 py-0.5 rounded text-[9px] font-black tracking-wider uppercase bg-slate-100 dark:bg-slate-800 text-slate-400">
                                {adv.category}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-300 font-medium">
                              {adv.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Operational sign-off info */}
                  <div className="mt-5 p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[11px] text-slate-400 flex items-start gap-2">
                    <Info className="w-4 h-4 flex-shrink-0 text-indigo-400 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-300">Safety Compliance standard:</span> Advice maps directly to industrial safety thresholds regarding wind speed gales, extreme ambient heat limits, freeze warnings, and atmospheric lightning codes.
                    </div>
                  </div>

                </div>

                {/* 3. 7-DAY METEOROLOGICAL FORECAST DECK */}
                <div className={`p-6 sm:p-8 rounded-3xl border ${themeMode === 'dark' ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-100 shadow-sm'}`} id="forecast-deck-panel">
                  
                  <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="p-2 rounded-xl bg-teal-500/10 text-teal-500">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight">7-Day Operations Horizon</h3>
                      <p className="text-xs text-slate-400 font-medium">Advanced planning window of high and low thermal margins</p>
                    </div>
                  </div>

                  {/* Forecast Day Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5" id="forecast-days-grid">
                    {forecast.map((day, idx) => {
                      const details = getWeatherDetails(day.weatherCode);
                      const DayIcon = details.icon;

                      return (
                        <div
                          key={`${day.date}-${idx}`}
                          className={`p-4 rounded-2xl border text-center flex flex-col justify-between items-center transition-all hover:scale-[1.03] ${themeMode === 'dark' ? 'bg-slate-950/60 border-slate-850/80 hover:bg-slate-800/50' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                          id={`forecast-card-day-${idx}`}
                        >
                          {/* Day Labels */}
                          <div className="space-y-0.5">
                            <p className="text-xs font-extrabold">{day.dayName}</p>
                            <p className="text-[10px] text-slate-400 font-semibold">{day.date}</p>
                          </div>

                          {/* Weather Condition Icon with color gradient */}
                          <div className={`my-3.5 p-2 rounded-xl bg-gradient-to-tr ${details.gradient} text-white shadow-md`}>
                            <DayIcon className="w-5 h-5" />
                          </div>

                          {/* Forecast Temps */}
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{details.label}</p>
                            <div className="flex items-center justify-center gap-1.5 text-xs font-black mt-1">
                              <span className="text-teal-500" title="Daily Minimum">{formatTemp(day.tempMin)}</span>
                              <span className="text-slate-400 text-[10px] font-normal">/</span>
                              <span className="text-orange-400" title="Daily Maximum">{formatTemp(day.tempMax)}</span>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>
              </>
            ) : (
              // Empty / Searching skeleton loaders
              <div className="py-24 text-center flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="w-10 h-10 animate-spin text-teal-600" />
                <p className="text-slate-400 text-sm font-semibold">Synchronizing Open-Meteo core data services...</p>
              </div>
            )}

          </div>

        </div>

      </main>

      {/* Modern Compact Footer */}
      <footer className={`mt-16 py-6 border-t text-center ${themeMode === 'dark' ? 'bg-slate-950 border-slate-900 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="font-semibold">Weather Intelligence &copy; 2026. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px]">API Source: Open-Meteo Public Core</span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></span>
            <span className="font-mono text-[11px]">Developer: Naveen Kotaru</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
