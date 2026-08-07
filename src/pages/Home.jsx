import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { useFlightQuery } from '../hooks/useFlightQuery';
import { useSettings } from '../features/settings/SettingsContext';
import { PAKISTANI_AIRPORTS } from '../constants/airports';
import { Plane, Star, ShieldAlert, ArrowRight, Activity, Clock, ShieldCheck, Map, History } from 'lucide-react';

export const Home = () => {
  const navigate = useNavigate();
  const { theme, favorites, toggleFavorite, recentSearches, addRecentSearch } = useSettings();
  const [searchVal, setSearchVal] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Query ALL flights today to calculate statistics and plot plane coordinates dynamically
  const { data: flightsData, isLoading } = useFlightQuery({}, {
    staleTime: 30000 // Cache for 30s
  });

  const flightsListRaw = flightsData?.data || [];
  const isDemoMode = flightsData?.isDemoMode || false;

  const pkIataSet = React.useMemo(() => new Set(PAKISTANI_AIRPORTS.map(ap => ap.iata)), []);

  // Filter flights to only include departures from or arrivals to Pakistan
  const flightsList = React.useMemo(() => {
    return flightsListRaw.filter(f => 
      pkIataSet.has(f.departure?.iata) || pkIataSet.has(f.arrival?.iata)
    );
  }, [flightsListRaw, pkIataSet]);

  // 1. Calculate dynamic statistics
  const activeTracksCount = flightsList.filter(f => f.flight_status === 'active').length;
  const delayedFlights = flightsList.filter(f => f.departure.delay > 0 || f.arrival.delay > 0);
  
  // On-time Performance (OTP)
  const otpPercent = flightsList.length > 0
    ? Math.round(((flightsList.length - delayedFlights.length) / flightsList.length) * 100)
    : 100;

  // Average delay index
  const avgDelay = delayedFlights.length > 0
    ? Math.round(delayedFlights.reduce((sum, f) => sum + Math.max(f.departure.delay, f.arrival.delay), 0) / delayedFlights.length)
    : 0;

  // Determine Busiest Terminal Hub dynamically
  const getBusiestHub = () => {
    if (flightsList.length === 0) return 'Karachi (KHI)';
    const counts = {};
    flightsList.forEach(f => {
      if (f.departure.iata) counts[f.departure.iata] = (counts[f.departure.iata] || 0) + 1;
      if (f.arrival.iata) counts[f.arrival.iata] = (counts[f.arrival.iata] || 0) + 1;
    });

    const sortedHubs = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const busiestIata = sortedHubs[0]?.[0];
    const match = PAKISTANI_AIRPORTS.find(a => a.iata === busiestIata);
    return match ? `${match.city} (${match.iata})` : 'Karachi (KHI)';
  };

  // 2. Search Box Handlers
  const triggerSearch = (query) => {
    if (!query || !query.trim()) return;
    const trimmed = query.trim();
    addRecentSearch(trimmed);
    navigate(`/flights?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      triggerSearch(searchVal);
      setShowSuggestions(false);
    }
  };

  // Autocomplete hints
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchVal(value);
    
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    const q = value.toUpperCase().trim();
    const matches = [];

    // Match airports
    const matchedApts = PAKISTANI_AIRPORTS.filter(ap =>
      ap.iata.includes(q) || ap.icao.includes(q) || ap.city.toUpperCase().includes(q)
    ).slice(0, 3);

    matchedApts.forEach(ap => {
      matches.push({ type: 'airport', code: ap.iata, text: `${ap.city} Airport (${ap.iata})` });
    });

    // Match flight prefixes
    if (/^[a-zA-Z0-9]{2,5}$/.test(q)) {
      matches.push({ type: 'flight', code: q, text: `Track Flight ${q}` });
    }

    setSuggestions(matches);
    setShowSuggestions(true);
  };

  // 3. Map Config and Beacons
  const mapCenter = [30.15, 69.15]; // Centered coordinates for clean view of Pakistan
  const mapTileClass = '';

  // Custom DivIcon for airport beacons (pulsing circles)
  const createAirportIcon = () => L.divIcon({
    html: `<div class="relative flex items-center justify-center select-none pointer-events-none">
      <div class="absolute w-5 h-5 rounded-full bg-aviation-accent/10 animate-ping duration-1000"></div>
      <div class="w-3.5 h-3.5 rounded-full bg-white border-2 border-aviation-accent flex items-center justify-center shadow-sm">
        <div class="w-1.5 h-1.5 rounded-full bg-aviation-accent"></div>
      </div>
    </div>`,
    className: 'airport-beacon-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  // Custom plane icon (SVG vector facing travel heading)
  const createPlaneIcon = (flight) => {
    // Determine heading angle based on path vectors (fallback to 45 deg)
    let heading = 45;
    if (flight.departure.coordinates && flight.arrival.coordinates) {
      const dLat = flight.arrival.coordinates[0] - flight.departure.coordinates[0];
      const dLng = flight.arrival.coordinates[1] - flight.departure.coordinates[1];
      heading = Math.round((Math.atan2(dLng, dLat) * 180) / Math.PI) - 45;
    }

    return L.divIcon({
      html: `<div style="transform: rotate(${heading}deg); color: var(--av-accent);" class="drop-shadow-sm transition-transform duration-300">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.8-.2-1.6.2-1.8 1-.2.8.2 1.6 1 1.8l7.8 2.6-3.8 3.8-3.4-.6c-.5-.1-1.1.1-1.4.5l-.5.5c-.3.3-.3.8 0 1.1l3 3c.3.3.8.3 1.1 0l.5-.5c.4-.3.6-.9.5-1.4l-.6-3.4 3.8-3.8 2.6 7.8c.2.8 1 1.2 1.8 1 .8-.2 1.2-1 1-1.8z"/>
        </svg>
      </div>`,
      className: 'plane-marker-icon',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  };

  const getAirportCount = (iata, type) => {
    return flightsList.filter(f => 
      type === 'departures' ? f.departure.iata === iata : f.arrival.iata === iata
    ).length;
  };

  // NOTAM Advisories
  const advisories = [
    {
      id: 'NOTAM-01',
      title: 'M4 Runway Maintenance (OPIS)',
      airport: 'ISB',
      severity: 'warning',
      text: 'Islamabad runway 10R/28L closed for routine instrument calibration between 02:00 UTC and 04:00 UTC. Minimal delays expected.'
    },
    {
      id: 'NOTAM-02',
      title: 'CAT-II Approach Alert (OPKC)',
      airport: 'KHI',
      severity: 'info',
      text: 'Jinnah Int\'l experiencing morning low cloud decks. Approaches upgraded to ILS Cat II. Air operations normal.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-10 text-aviation-text flex-grow flex flex-col justify-start">
      
      {flightsData?.apiError && (
        <div className="bg-amber-500/[0.04] border border-amber-500/20 text-amber-800 rounded-lg p-4 flex items-start gap-3.5 text-xs select-none">
          <ShieldAlert size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-900">
              {flightsData.apiError.toLowerCase().includes('limit') || flightsData.apiError.toLowerCase().includes('quota') || flightsData.apiError.toLowerCase().includes('key')
                ? 'Live Radar Feed Restricted (API Limit Reached)'
                : 'Live Radar Feed Offline (Network/Server Connection Issue)'}
            </p>
            <p className="text-aviation-muted font-medium leading-relaxed select-text">
              {flightsData.apiError}. The flight telemetry dashboard has automatically activated its local simulated tracking backup.
            </p>
          </div>
        </div>
      )}

      {/* 1. Header & Search Console */}
      <section className="max-w-2xl mx-auto w-full text-center space-y-6 pt-6 relative select-none">
        <div className="space-y-2">
          <h1 className="text-hero font-bold tracking-tight">
            Search Flight Telemetry
          </h1>
          <p className="text-sm text-aviation-muted font-sans uppercase tracking-wider">
            Live Pakistani Airspace Information & Radar Tracking
          </p>
        </div>
        
        <div className="relative">
          <div className="absolute left-4 top-4 text-aviation-muted pointer-events-none">
            <Activity size={20} className="animate-pulse" />
          </div>
          <input
            type="text"
            value={searchVal}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            placeholder="Type flight code (e.g. PK301) or airport (e.g. KHI)..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-aviation-border hover:border-aviation-accent/30 focus:border-aviation-accent focus:bg-white focus:outline-none rounded-sm text-base tracking-wide shadow-subtle transition-all duration-200"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-aviation-border rounded-sm shadow-subtle z-50 text-left overflow-hidden">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSearchVal(s.code);
                    setShowSuggestions(false);
                    triggerSearch(s.code);
                  }}
                  className="w-full px-4 py-3.5 border-b border-aviation-border/60 last:border-0 hover:bg-aviation-bg text-sm font-medium text-aviation-text flex items-center justify-between cursor-pointer"
                >
                  <span>{s.text}</span>
                  <ArrowRight size={14} className="text-aviation-accent" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Map Centerpiece (Largest Element) */}
      <section className="bg-aviation-card border border-aviation-border rounded-xl p-3 h-[450px] md:h-[520px] shadow-subtle relative overflow-hidden select-none">
        
        {/* Overlay HUD indicators */}
        <div className="absolute top-6 left-6 z-[400] flex gap-2">
          <div className="px-3 py-1.5 bg-white/90 backdrop-blur-md border border-aviation-border text-[10px] font-sans font-semibold text-aviation-text rounded-md flex items-center gap-1.5 uppercase tracking-wider shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-aviation-accent animate-pulse"></span>
            Pakistan Airspace Radar
          </div>
        </div>

        <MapContainer
          center={mapCenter}
          zoom={5.2}
          scrollWheelZoom={false}
          className="w-full h-full rounded-lg"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {/* Airport Beacons */}
          {PAKISTANI_AIRPORTS.map(ap => {
            const deps = getAirportCount(ap.iata, 'departures');
            const arrs = getAirportCount(ap.iata, 'arrivals');
            
            return (
              <Marker
                key={ap.iata}
                position={ap.coordinates}
                icon={createAirportIcon(ap.iata, ap.city)}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={0.9}>
                  <span className="font-sans text-[10px] font-bold">{ap.city} ({ap.iata})</span>
                </Tooltip>
                
                <Popup minWidth={180}>
                  <div className="font-sans text-xs space-y-2">
                    <div className="border-b border-gray-100 pb-1.5">
                      <span className="font-bold text-sm block text-gray-800">{ap.name}</span>
                      <span className="text-[9px] text-gray-500 block uppercase font-sans tracking-wide mt-0.5">{ap.city} • {ap.icao}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-gray-400 block font-semibold">DEPARTURES</span>
                        <span className="font-bold text-gray-700 text-xs">{deps}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-semibold">ARRIVALS</span>
                        <span className="font-bold text-gray-700 text-xs">{arrs}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/airports/${ap.iata}`)}
                      className="w-full mt-2.5 py-2 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans text-[10px] font-semibold rounded-md cursor-pointer transition-colors text-center shadow-sm"
                    >
                      OPEN STATION CONTROL
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Active Flight Markers */}
          {flightsList.filter(f => f.flight_status === 'active' && f.live).map(flight => (
            <Marker
              key={flight.flight_id}
              position={[flight.live.latitude, flight.live.longitude]}
              icon={createPlaneIcon(flight)}
            >
              <Tooltip direction="top" offset={[0, -10]}>
                <span className="font-sans text-[9px] font-semibold">{flight.flight.iata} ({flight.departure.iata}➔{flight.arrival.iata})</span>
              </Tooltip>
              
              <Popup>
                <div className="font-sans text-xs space-y-1.5">
                  <div className="border-b border-gray-100 pb-1.5">
                    <span className="font-bold text-gray-800 block text-xs">FLIGHT {flight.flight.iata}</span>
                    <span className="text-[9px] text-gray-400 block uppercase tracking-wide mt-0.5">{flight.airline.name}</span>
                  </div>
                  <div>ALTITUDE: <span className="font-bold text-gray-700">{flight.live.altitude?.toLocaleString()} FT</span></div>
                  <div>SPEED: <span className="font-bold text-gray-700">{flight.live.speed} KTS</span></div>
                  <div>ROUTE: <span className="font-bold text-gray-700">{flight.departure.iata} ➔ {flight.arrival.iata}</span></div>
                  <button
                    onClick={() => navigate(`/flights/${flight.flight_id}`)}
                    className="w-full mt-2 py-1.5 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans text-[10px] font-semibold rounded-md cursor-pointer transition-colors text-center shadow-sm"
                  >
                    OPEN RADAR HUD
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </section>

      {/* 3. Today's Flight Activity Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 select-none">
        
        <div className="bg-aviation-card border border-aviation-border rounded-lg p-6 flex flex-col justify-between shadow-subtle min-h-[120px] transition-all duration-200 hover:shadow-md">
          <div className="flex justify-between items-center text-aviation-muted mb-2">
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider">On-Time Performance</span>
            <ShieldCheck size={16} className="text-green-500" />
          </div>
          <div>
            <span className="text-3xl font-bold font-sans text-green-500">
              {isLoading ? '...' : `${otpPercent}%`}
            </span>
            <span className="block text-[10px] text-aviation-muted uppercase tracking-wider mt-1 font-semibold">Flights On Schedule</span>
          </div>
        </div>

        <div className="bg-aviation-card border border-aviation-border rounded-lg p-6 flex flex-col justify-between shadow-subtle min-h-[120px] transition-all duration-200 hover:shadow-md">
          <div className="flex justify-between items-center text-aviation-muted mb-2">
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider">Busiest Terminal Hub</span>
            <Map size={16} className="text-aviation-accent" />
          </div>
          <div>
            <span className="text-xl font-bold font-sans text-aviation-text truncate block max-w-full leading-tight">
              {isLoading ? '...' : getBusiestHub()}
            </span>
            <span className="block text-[10px] text-aviation-muted uppercase tracking-wider mt-1 font-semibold">Peak Traffic Airport</span>
          </div>
        </div>

        <div className="bg-aviation-card border border-aviation-border rounded-lg p-6 flex flex-col justify-between shadow-subtle min-h-[120px] transition-all duration-200 hover:shadow-md">
          <div className="flex justify-between items-center text-aviation-muted mb-2">
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider">Active Airspace Tracks</span>
            <Plane size={16} className="transform -rotate-45 text-aviation-accent" />
          </div>
          <div>
            <span className="text-3xl font-bold font-sans text-aviation-accent">
              {isLoading ? '...' : activeTracksCount}
            </span>
            <span className="block text-[10px] text-aviation-muted uppercase tracking-wider mt-1 font-semibold">Active En-Route Flights</span>
          </div>
        </div>

        <div className="bg-aviation-card border border-aviation-border rounded-lg p-6 flex flex-col justify-between shadow-subtle min-h-[120px] transition-all duration-200 hover:shadow-md">
          <div className="flex justify-between items-center text-aviation-muted mb-2">
            <span className="text-[10px] font-sans font-semibold uppercase tracking-wider">Average Delay Index</span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <div>
            <span className="text-3xl font-bold font-sans text-amber-500">
              {isLoading ? '...' : `${avgDelay}m`}
            </span>
            <span className="block text-[10px] text-aviation-muted uppercase tracking-wider mt-1 font-semibold">Delay average today</span>
          </div>
        </div>

      </section>

      {/* 4. Popular Airports, NOTAM Alerts & Recent Searches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Grid: Popular Airports */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-bold font-sans tracking-wider uppercase text-aviation-muted select-none">
            Popular Airports
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PAKISTANI_AIRPORTS.slice(0, 4).map(ap => {
              const isFav = favorites.includes(ap.iata);
              return (
                <div 
                  key={ap.iata}
                  className="bg-aviation-card border border-aviation-border rounded-lg p-6 flex flex-col justify-between shadow-subtle hover:shadow-md hover:border-aviation-accent/20 transition-all duration-200 select-none"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-semibold text-aviation-text">{ap.name}</h3>
                      <p className="text-[10px] text-aviation-muted uppercase tracking-wider mt-0.5">{ap.city} • {ap.icao}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleFavorite(ap.iata)}
                        className={`p-1.5 rounded-md hover:bg-aviation-bg transition-colors cursor-pointer ${isFav ? 'text-amber-500' : 'text-aviation-muted hover:text-aviation-text'}`}
                        aria-label={isFav ? "Remove favorite" : "Add favorite"}
                      >
                        <Star size={14} fill={isFav ? "currentColor" : "none"} />
                      </button>
                      <span className="px-2 py-0.5 bg-aviation-bg border border-aviation-border rounded-sm text-[10px] font-semibold text-aviation-accent flex items-center justify-center">
                        {ap.iata}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => navigate(`/flights?airport=${ap.iata}&type=departures`)}
                      className="flex-1 py-2 bg-aviation-bg hover:bg-aviation-border/30 border border-aviation-border text-xs font-semibold rounded-md cursor-pointer text-center transition-all duration-150 btn-animate text-aviation-text"
                    >
                      DEPARTURES
                    </button>
                    <button
                      onClick={() => navigate(`/flights?airport=${ap.iata}&type=arrivals`)}
                      className="flex-1 py-2 bg-aviation-bg hover:bg-aviation-border/30 border border-aviation-border text-xs font-semibold rounded-md cursor-pointer text-center transition-all duration-150 btn-animate text-aviation-text"
                    >
                      ARRIVALS
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sidebar: NOTAM alerts and Recent Searches */}
        <div className="space-y-8 select-none">
          
          {/* NOTAM advisories */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold font-sans tracking-wider uppercase text-aviation-muted">
              NOTAM Notices
            </h2>
            <div className="space-y-4">
              {advisories.map(adv => (
                <div 
                  key={adv.id}
                  className={`p-4 rounded-lg bg-aviation-card border shadow-subtle flex gap-3 text-xs leading-normal select-none ${adv.severity === 'warning' ? 'border-amber-500/10 bg-amber-500/[0.03] text-amber-900' : 'border-aviation-border text-aviation-text'}`}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <ShieldAlert size={16} className={adv.severity === 'warning' ? 'text-amber-500' : 'text-aviation-accent'} />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="font-semibold text-xs truncate">{adv.title}</h3>
                    <p className="text-[11px] text-aviation-muted leading-relaxed select-text">{adv.text}</p>
                    <span className="inline-block text-[9px] bg-aviation-bg text-aviation-accent font-semibold px-2 py-0.5 rounded-sm border border-aviation-border mt-1">
                      STATION: {adv.airport}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-bold font-sans tracking-wider uppercase text-aviation-muted flex items-center gap-1.5">
                <History size={14} />
                Recent Searches
              </h2>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearchVal(term);
                      triggerSearch(term);
                    }}
                    className="px-3 py-1.5 bg-aviation-card border border-aviation-border hover:border-aviation-accent/25 hover:text-aviation-text rounded-md text-xs font-medium text-aviation-text cursor-pointer transition-all duration-150 shadow-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
