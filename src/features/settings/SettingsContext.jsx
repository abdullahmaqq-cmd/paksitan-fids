import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  // Load preferences from localStorage or fallback to defaults
  // Load preferences from localStorage or fallback to defaults with migration support
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('av_theme');
    if (saved === 'cockpit' || saved === 'radar' || saved === 'day' || saved === 'terminal-light' || saved === 'morning-flight') return 'cloud-white';
    return saved || 'cloud-white';
  });
  const [density, setDensity] = useState(() => localStorage.getItem('av_density') || 'comfortable');
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('av_reduce_motion') === 'true');
  const [homeAirport, setHomeAirport] = useState(() => localStorage.getItem('av_home_airport') || 'KHI');
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('av_favorites') || '["KHI", "LHR"]');
    } catch {
      return ["KHI", "LHR"];
    }
  });
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('av_recent_searches') || '[]');
    } catch {
      return [];
    }
  });

  // Track user online status
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync state to DOM and localStorage
  useEffect(() => {
    // Remove existing legacy and new theme classes
    document.documentElement.classList.remove(
      'theme-cloud-white', 
      'theme-terminal-light', 
      'theme-morning-flight',
      'theme-dark-mode',
      'theme-cockpit', 
      'theme-radar', 
      'theme-day'
    );
    // Add current theme class
    document.documentElement.classList.add(`theme-${theme}`);
    localStorage.setItem('av_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('av_density', density);
  }, [density]);

  useEffect(() => {
    if (reduceMotion) {
      document.body.classList.add('reduce-motion');
    } else {
      document.body.classList.remove('reduce-motion');
    }
    localStorage.setItem('av_reduce_motion', String(reduceMotion));
  }, [reduceMotion]);

  useEffect(() => {
    localStorage.setItem('av_home_airport', homeAirport);
  }, [homeAirport]);

  useEffect(() => {
    localStorage.setItem('av_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('av_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Actions
  const toggleFavorite = (iata) => {
    setFavorites(prev => {
      const code = iata.toUpperCase();
      if (prev.includes(code)) {
        return prev.filter(f => f !== code);
      } else {
        return [...prev, code];
      }
    });
  };

  const addRecentSearch = (query) => {
    if (!query || !query.trim()) return;
    const trimmed = query.trim();
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 5); // Keep last 5 searches
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const resetAllPreferences = () => {
    localStorage.removeItem('av_theme');
    localStorage.removeItem('av_density');
    localStorage.removeItem('av_reduce_motion');
    localStorage.removeItem('av_home_airport');
    localStorage.removeItem('av_favorites');
    localStorage.removeItem('av_recent_searches');
    localStorage.removeItem('av_stack_api_key');
    
    setTheme('cloud-white');
    setDensity('comfortable');
    setReduceMotion(false);
    setHomeAirport('KHI');
    setFavorites(['KHI', 'LHR']);
    setRecentSearches([]);
    
    // Force reload to flush cache/key states
    window.location.reload();
  };

  return (
    <SettingsContext.Provider value={{
      theme,
      setTheme,
      density,
      setDensity,
      reduceMotion,
      setReduceMotion,
      homeAirport,
      setHomeAirport,
      favorites,
      toggleFavorite,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      resetAllPreferences,
      isOnline
    }}>
      {children}
    </SettingsContext.Provider>
  );
};
