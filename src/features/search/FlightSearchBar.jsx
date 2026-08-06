import React, { useState, useEffect, useRef } from 'react';
import { Search, X, History, MapPin, Plane, ArrowRight } from 'lucide-react';
import { PAKISTANI_AIRPORTS } from '../../constants/airports';
import { useSettings } from '../settings/SettingsContext';

export const FlightSearchBar = ({ onSearch, placeholder = 'Search flight number, airport (IATA/ICAO), or city...', initialValue = '' }) => {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { recentSearches, addRecentSearch, clearRecentSearches } = useSettings();
  const searchContainerRef = useRef(null);

  // Synchronize initial values if updated externally
  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  // Click outside listener to close autocomplete list
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search logic to generate suggestions
  useEffect(() => {
    if (!query.trim()) {
      // If empty, show recent searches as suggestions
      const recentOpts = recentSearches.map(term => ({
        type: 'history',
        value: term,
        label: term
      }));
      setSuggestions(recentOpts);
      return;
    }

    const delayDebounce = setTimeout(() => {
      const q = query.toUpperCase().trim();
      const tempSuggestions = [];

      // 1. Search in Pakistani Airport database
      const matchedAirports = PAKISTANI_AIRPORTS.filter(ap => 
        ap.iata.includes(q) ||
        ap.icao.includes(q) ||
        ap.city.toUpperCase().includes(q) ||
        ap.name.toUpperCase().includes(q)
      ).slice(0, 3); // Max 3 airport matches

      matchedAirports.forEach(ap => {
        tempSuggestions.push({
          type: 'airport',
          value: ap.iata,
          label: `${ap.city} (${ap.iata} / ${ap.icao})`,
          sublabel: ap.name
        });
      });

      // 2. Offer flight search suggestions if it starts with PK or looks like a flight number
      const cleanNum = q.replace(/\s+/g, '');
      if (/^[A-Z0-9]{2,6}$/.test(cleanNum)) {
        tempSuggestions.push({
          type: 'flight',
          value: cleanNum,
          label: `Track Flight ${cleanNum}`,
          sublabel: 'View detailed flight status and route map'
        });
      }

      setSuggestions(tempSuggestions);
      setActiveSuggestionIndex(-1);
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [query, recentSearches]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setShowSuggestions(true);
      setActiveSuggestionIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setShowSuggestions(true);
      setActiveSuggestionIndex(prev => 
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIndex >= 0 && activeSuggestionIndex < suggestions.length) {
        selectSuggestion(suggestions[activeSuggestionIndex]);
      } else {
        triggerSearch(query);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const selectSuggestion = (suggestion) => {
    setQuery(suggestion.value);
    setShowSuggestions(false);
    triggerSearch(suggestion.value);
  };

  const triggerSearch = (searchVal) => {
    if (!searchVal.trim()) return;
    addRecentSearch(searchVal);
    onSearch(searchVal);
  };

  const clearInput = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(true);
  };

  return (
    <div ref={searchContainerRef} className="relative w-full">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-aviation-muted pointer-events-none">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={query}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3.5 bg-aviation-card border border-aviation-border hover:border-aviation-accent/35 focus:border-aviation-accent text-aviation-text placeholder-aviation-muted/65 rounded-md font-sans text-sm focus:outline-none transition-all duration-200"
          aria-label="Flight Search Console"
          autoComplete="off"
        />
        {query && (
          <button
            onClick={clearInput}
            className="absolute right-4 p-1 text-aviation-muted hover:text-aviation-text rounded-full hover:bg-aviation-border/30 transition-colors duration-150 cursor-pointer"
            aria-label="Clear search input"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown List */}
      {showSuggestions && suggestions.length > 0 && (
        <div 
          className="absolute left-0 right-0 mt-1.5 bg-aviation-card border border-aviation-border rounded-md shadow-aviation z-50 overflow-hidden"
          role="listbox"
        >
          {suggestions.map((item, index) => (
            <div
              key={index}
              role="option"
              aria-selected={index === activeSuggestionIndex}
              onClick={() => selectSuggestion(item)}
              className={`
                flex items-center gap-3.5 px-4 py-3 border-b border-aviation-border/40 last:border-b-0 cursor-pointer transition-colors duration-150
                ${index === activeSuggestionIndex ? 'bg-aviation-accent-subtle/50 text-aviation-text' : 'hover:bg-aviation-border/20'}
              `}
            >
              {item.type === 'history' && <History size={15} className="text-aviation-muted" />}
              {item.type === 'airport' && <MapPin size={15} className="text-aviation-accent" />}
              {item.type === 'flight' && <Plane size={15} className="text-aviation-accent transform -rotate-45" />}

              <div className="flex-grow min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold font-sans truncate">{item.label}</span>
                  {item.type === 'history' && <span className="text-[9px] text-aviation-muted font-technical">RECENT</span>}
                </div>
                {item.sublabel && (
                  <span className="block text-[10px] text-aviation-muted truncate mt-0.5">{item.sublabel}</span>
                )}
              </div>
              <ArrowRight size={12} className="text-aviation-muted opacity-50 flex-shrink-0" />
            </div>
          ))}
          
          {/* History utilities (only displayed when searching history) */}
          {suggestions[0]?.type === 'history' && (
            <div className="px-4 py-2 bg-aviation-bg/50 border-t border-aviation-border/50 flex justify-between items-center text-[10px] font-technical">
              <span className="text-aviation-muted">RECENT SEARCH LOGS</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  clearRecentSearches();
                }}
                className="text-aviation-accent hover:underline cursor-pointer"
              >
                Clear History
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
