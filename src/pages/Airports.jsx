import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFlightQuery } from '../hooks/useFlightQuery';
import { PAKISTANI_AIRPORTS, getAirportByIata } from '../constants/airports';
import { Compass, AlertCircle, ArrowLeft, Star, Wind, ArrowRight, Table, Landmark } from 'lucide-react';
import { useSettings } from '../features/settings/SettingsContext';
import { AirportGridSkeleton } from '../components/Common/Loader';

// Helper to parse runway designations (e.g., '18L/36R' -> bearing 180 degrees)
const parseRunwayHeading = (designation) => {
  const match = designation.match(/^(\d+)/);
  if (match) {
    const num = parseInt(match[1], 10);
    return num * 10; // bearing heading in degrees (0 - 360)
  }
  return 0;
};

// Interactive SVG Runway Compass Component
const RunwayCompass = ({ runways }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-3 p-4 bg-aviation-bg/30 border border-aviation-border/40 rounded-lg select-none">
      <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-aviation-muted">Runway Alignment Compass</span>
      <div className="relative w-36 h-36 border border-aviation-border rounded-full flex items-center justify-center bg-white shadow-sm">
        
        {/* Compass markings */}
        <span className="absolute top-1.5 text-[9px] font-sans text-aviation-accent font-bold">N</span>
        <span className="absolute bottom-1.5 text-[9px] font-sans text-aviation-muted font-semibold">S</span>
        <span className="absolute left-2.5 text-[9px] font-sans text-aviation-muted font-semibold">W</span>
        <span className="absolute right-2.5 text-[9px] font-sans text-aviation-muted font-semibold">E</span>

        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Compass grid rings */}
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--av-border)" strokeWidth="0.5" strokeDasharray="1,2" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="var(--av-border)" strokeWidth="0.5" strokeDasharray="1,2" />

          {/* Crosshairs */}
          <line x1="50" y1="6" x2="50" y2="94" stroke="var(--av-border)" strokeWidth="0.5" strokeDasharray="1,3" />
          <line x1="6" y1="50" x2="94" y2="50" stroke="var(--av-border)" strokeWidth="0.5" strokeDasharray="1,3" />

          {runways.map((runway, idx) => {
            const heading = parseRunwayHeading(runway.designation);
            // Convert to radians. Note: we rotate the SVG by -90 deg, so 0 heading is vertical North.
            const angleRad = (heading * Math.PI) / 180;
            const x1 = 50 - 38 * Math.cos(angleRad);
            const y1 = 50 - 38 * Math.sin(angleRad);
            const x2 = 50 + 38 * Math.cos(angleRad);
            const y2 = 50 + 38 * Math.sin(angleRad);

            return (
              <g key={idx}>
                {/* Main runway asphalt/concrete line */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--av-accent)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                {/* Runway dashed center line */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--av-bg)"
                  strokeWidth="0.6"
                  strokeDasharray="2,2"
                />
                {/* Runway labels at endpoints */}
                <text
                  x={x2}
                  y={y2 + 2}
                  fill="var(--av-text)"
                  fontSize="4.5"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="font-sans select-none pointer-events-none"
                  transform={`rotate(90, ${x2}, ${y2})`}
                >
                  {runway.designation.split('/')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const Airports = () => {
  const { iata } = useParams();
  const navigate = useNavigate();
  const { favorites, toggleFavorite, homeAirport } = useSettings();

  // Fetch all flights to compute dynamic stats
  const { data: flightsData, isLoading, isError, refetch } = useFlightQuery({}, {
    staleTime: 40000
  });

  const flightsList = flightsData?.data || [];

  // Render Single Airport Overview
  if (iata) {
    const airport = getAirportByIata(iata);
    if (!airport) {
      return (
        <div className="max-w-md mx-auto my-16 p-8 bg-white border border-aviation-border rounded-lg text-center space-y-4 text-aviation-text shadow-subtle">
          <AlertCircle size={32} className="mx-auto text-red-500" />
          <h1 className="text-lg font-bold font-sans">Airport Not Found</h1>
          <p className="text-xs text-aviation-muted">
            The airport code "{iata.toUpperCase()}" is not registered in our Pakistan airspace database.
          </p>
          <button 
            onClick={() => navigate('/airports')}
            className="px-5 py-2.5 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans font-semibold text-xs rounded-md transition-all duration-150 cursor-pointer btn-animate shadow-sm"
          >
            Return to Directory
          </button>
        </div>
      );
    }

    const isFav = favorites.includes(airport.iata);

    // Calculate dynamic stats
    const airportDepartures = flightsList.filter(f => f.departure.iata === airport.iata);
    const airportArrivals = flightsList.filter(f => f.arrival.iata === airport.iata);
    const depDelayed = airportDepartures.filter(f => f.departure.delay > 0).length;
    const arrDelayed = airportArrivals.filter(f => f.arrival.delay > 0).length;

    const operatingAirlines = new Set([
      ...airportDepartures.map(f => f.airline.name),
      ...airportArrivals.map(f => f.airline.name)
    ]);

    const destinations = airportDepartures.map(f => f.arrival.city);
    const popularDest = destinations.length > 0 
      ? Object.entries(destinations.reduce((acc, c) => ({ ...acc, [c]: (acc[c] || 0) + 1 }), {}))
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(entry => entry[0])
      : [];

    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-8 text-aviation-text flex-grow flex flex-col justify-start">
        
        {/* Back Link */}
        <div>
          <button
            onClick={() => navigate('/airports')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-aviation-muted hover:text-aviation-text cursor-pointer transition-colors duration-150 py-2 px-4 bg-white border border-aviation-border rounded-md shadow-subtle btn-animate"
          >
            <ArrowLeft size={14} />
            Back to Directory
          </button>
        </div>

        {/* Airport Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-aviation-border pb-6 select-none">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold font-sans tracking-tight">{airport.name}</h1>
              <button
                onClick={() => toggleFavorite(airport.iata)}
                className={`p-1.5 rounded-md hover:bg-aviation-bg transition-colors cursor-pointer ${isFav ? 'text-amber-500' : 'text-aviation-muted hover:text-aviation-text'}`}
                aria-label={isFav ? "Unfavorite airport" : "Favorite airport"}
              >
                <Star size={18} fill={isFav ? "currentColor" : "none"} />
              </button>
            </div>
            <p className="text-xs text-aviation-muted font-sans uppercase tracking-wider">
              {airport.city}, {airport.province} • IATA: {airport.iata} • ICAO: {airport.icao}
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/flights?airport=${airport.iata}&type=departures`)}
              className="px-5 py-2.5 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans font-semibold text-xs rounded-md transition-all duration-150 cursor-pointer btn-animate shadow-sm"
            >
              DEPARTURES FIDS
            </button>
            <button
              onClick={() => navigate(`/flights?airport=${airport.iata}&type=arrivals`)}
              className="px-5 py-2.5 bg-white hover:bg-aviation-bg border border-aviation-border text-xs font-sans font-semibold rounded-md transition-all duration-150 cursor-pointer btn-animate shadow-sm text-aviation-text"
            >
              ARRIVALS FIDS
            </button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Specs */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-aviation-border rounded-lg p-6 space-y-4 shadow-subtle">
              <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted border-b border-aviation-border/60 pb-3">
                Station Specifications
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs select-text font-sans">
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-aviation-border/40 pb-2">
                    <span className="text-aviation-muted font-medium">TIME ZONE:</span>
                    <span className="font-semibold text-aviation-text">{airport.timezone} (PKT)</span>
                  </div>
                  <div className="flex justify-between border-b border-aviation-border/40 pb-2">
                    <span className="text-aviation-muted font-medium">ELEVATION:</span>
                    <span className="font-semibold text-aviation-text">{airport.elevation}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between border-b border-aviation-border/40 pb-2">
                    <span className="text-aviation-muted font-medium">LATITUDE:</span>
                    <span className="font-semibold text-aviation-text">{airport.coordinates[0]}° N</span>
                  </div>
                  <div className="flex justify-between border-b border-aviation-border/40 pb-2">
                    <span className="text-aviation-muted font-medium">LONGITUDE:</span>
                    <span className="font-semibold text-aviation-text">{airport.coordinates[1]}° E</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 text-xs leading-relaxed text-aviation-muted border-t border-aviation-border/40 select-text font-sans font-medium">
                {airport.details}
              </div>
            </div>

            {/* Runways specifications & SVG Compass */}
            <div className="bg-white border border-aviation-border rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center shadow-subtle">
              
              {/* Compass Display */}
              <div className="md:col-span-1 flex justify-center">
                <RunwayCompass runways={airport.runways} />
              </div>

              {/* Runways Table details */}
              <div className="md:col-span-2 space-y-4 select-none">
                <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted border-b border-aviation-border/60 pb-2">
                  Runway Alignment Geometry
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-aviation-muted border-b border-aviation-border/60 pb-2 font-sans text-[10px] uppercase font-semibold">
                        <th className="pb-2.5">Designation</th>
                        <th className="pb-2.5">Length</th>
                        <th className="pb-2.5">Surface</th>
                      </tr>
                    </thead>
                    <tbody>
                      {airport.runways.map((runway, idx) => (
                        <tr key={idx} className="border-b border-aviation-border/30 last:border-0 font-sans text-xs">
                          <td className="py-3 font-semibold text-aviation-accent">{runway.designation}</td>
                          <td className="py-3 text-aviation-text font-medium">{runway.length}</td>
                          <td className="py-3 text-aviation-muted font-medium">{runway.surface}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Statistics & Weather */}
          <div className="space-y-8">
            
            <div className="bg-white border border-aviation-border rounded-lg p-6 space-y-4 shadow-subtle select-none">
              <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted border-b border-aviation-border/60 pb-3">
                Activity Snapshot
              </h2>
              
              <div className="space-y-4 text-xs font-medium font-sans">
                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-2">
                  <span className="text-aviation-muted">OUTBOUND FLIGHTS</span>
                  <span className="font-bold text-aviation-text text-sm">{isLoading ? '...' : airportDepartures.length}</span>
                </div>
                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-2">
                  <span className="text-aviation-muted">INBOUND FLIGHTS</span>
                  <span className="font-bold text-aviation-text text-sm">{isLoading ? '...' : airportArrivals.length}</span>
                </div>
                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-2 text-red-600">
                  <span>OUTBOUND DELAYS</span>
                  <span className="font-bold text-sm">{isLoading ? '...' : depDelayed}</span>
                </div>
                <div className="flex justify-between items-center text-red-600">
                  <span>INBOUND DELAYS</span>
                  <span className="font-bold text-sm">{isLoading ? '...' : arrDelayed}</span>
                </div>
                
                {operatingAirlines.size > 0 && (
                  <div className="border-t border-aviation-border/60 pt-4 text-[10px] space-y-1">
                    <span className="block text-aviation-muted uppercase tracking-wider font-semibold">Active Carriers</span>
                    <span className="block text-aviation-text text-xs leading-relaxed font-semibold">
                      {Array.from(operatingAirlines).slice(0, 3).join(', ')}
                      {operatingAirlines.size > 3 ? ` (+${operatingAirlines.size - 3} others)` : ''}
                    </span>
                  </div>
                )}

                {popularDest.length > 0 && (
                  <div className="border-t border-aviation-border/60 pt-4 text-[10px] space-y-1">
                    <span className="block text-aviation-muted uppercase tracking-wider font-semibold">Popular Routes</span>
                    <span className="block text-aviation-text text-xs leading-relaxed font-semibold">
                      {popularDest.join(' • ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Weather warning */}
            <div className="bg-white border border-aviation-border rounded-lg p-6 space-y-4 shadow-subtle select-none">
              <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted flex items-center gap-1.5">
                <Wind size={15} />
                METAR Weather Log
              </h2>
              <div className="py-6 text-center border border-dashed border-aviation-border rounded-lg bg-aviation-bg/30">
                <p className="text-xs font-semibold text-aviation-muted">Weather data unavailable</p>
                <p className="text-[10px] text-aviation-muted/70 mt-1.5 leading-relaxed px-4 font-medium">
                  Connect third-party weather API in environment config to fetch active METAR updates.
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    );
  }

  // --- Directory Layout with visual hierarchy (Major Hubs vs Regional list) ---
  
  // Categorize airports
  const majorHubCodes = ['KHI', 'LHR', 'ISB'];
  const majorHubs = PAKISTANI_AIRPORTS.filter(ap => majorHubCodes.includes(ap.iata));
  const regionalHubs = PAKISTANI_AIRPORTS.filter(ap => !majorHubCodes.includes(ap.iata));

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-10 text-aviation-text flex-grow flex flex-col justify-start">
      
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold font-sans tracking-tight flex items-center gap-2.5">
          <Compass size={24} className="text-aviation-accent" />
          Pakistan Hub Directory
        </h1>
        <p className="text-xs text-aviation-muted font-sans uppercase tracking-wider">
          Monitored Hub Stations & Terminal Overview
        </p>
      </div>

      {isLoading ? (
        <AirportGridSkeleton count={8} />
      ) : isError ? (
        <div className="p-8 bg-white border border-aviation-border rounded-lg text-center max-w-md mx-auto space-y-4 shadow-subtle">
          <AlertCircle size={28} className="mx-auto text-red-500" />
          <h2 className="text-base font-bold font-sans">Data Retrieval Failed</h2>
          <p className="text-xs text-aviation-muted leading-relaxed">
            Could not fetch active flight schedules to compile airport activity indexes.
          </p>
          <button 
            onClick={() => refetch()}
            className="px-5 py-2.5 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans font-semibold text-xs rounded-md transition-all btn-animate cursor-pointer shadow-sm"
          >
            Retry Call
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Section 1: Major Hubs */}
          <div className="space-y-4 select-none">
            <h2 className="text-xs font-bold font-sans tracking-wider uppercase text-aviation-muted flex items-center gap-2">
              <Landmark size={15} className="text-aviation-accent" />
              Primary Hub Stations
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {majorHubs.map(ap => {
                const isFav = favorites.includes(ap.iata);
                const deps = flightsList.filter(f => f.departure.iata === ap.iata).length;
                const arrs = flightsList.filter(f => f.arrival.iata === ap.iata).length;

                return (
                  <div 
                    key={ap.iata}
                    className={`bg-white border rounded-lg p-6 flex flex-col justify-between shadow-subtle hover:shadow-md hover:border-aviation-accent/25 transition-all duration-200 ${
                      homeAirport === ap.iata ? 'border-aviation-accent bg-aviation-accent-subtle/[0.03]' : 'border-aviation-border'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-aviation-text truncate max-w-[140px]">{ap.city}</h3>
                          {homeAirport === ap.iata && (
                            <span className="px-1.5 py-0.5 rounded-full bg-aviation-accent-subtle/50 text-[7px] font-sans font-semibold text-aviation-accent tracking-wider uppercase border border-aviation-accent/10">
                              HOME
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-aviation-muted font-medium mt-0.5">{ap.name}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleFavorite(ap.iata)}
                          className={`p-1 rounded hover:bg-aviation-bg transition-colors cursor-pointer ${isFav ? 'text-amber-500' : 'text-aviation-muted hover:text-aviation-text'}`}
                        >
                          <Star size={14} fill={isFav ? "currentColor" : "none"} />
                        </button>
                        <span className="px-2 py-0.5 bg-aviation-bg border border-aviation-border rounded-sm text-[10px] font-semibold text-aviation-accent flex items-center justify-center">
                          {ap.iata}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-aviation-border/60 py-3.5 mb-4 text-xs text-center font-sans">
                      <div className="border-r border-aviation-border/40">
                        <span className="block text-[9px] text-aviation-muted uppercase font-semibold tracking-wider mb-0.5">Outbound FIDS</span>
                        <span className="text-sm font-bold text-aviation-text">{deps}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-aviation-muted uppercase font-semibold tracking-wider mb-0.5">Inbound FIDS</span>
                        <span className="text-sm font-bold text-aviation-text">{arrs}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/airports/${ap.iata}`)}
                      className="w-full py-2.5 bg-aviation-bg hover:bg-aviation-accent hover:text-white border border-aviation-border hover:border-aviation-accent text-xs font-bold rounded-md cursor-pointer transition-colors flex items-center justify-center gap-1.5 btn-animate shadow-sm text-aviation-text"
                    >
                      OPEN CONSOLE <ArrowRight size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Regional Stations List Table */}
          <div className="space-y-4 select-none">
            <h2 className="text-xs font-bold font-sans tracking-wider uppercase text-aviation-muted flex items-center gap-2">
              <Table size={15} />
              Regional & Secondary Stations
            </h2>

            <div className="overflow-x-auto border border-aviation-border rounded-lg bg-white shadow-subtle custom-scrollbar">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-aviation-border bg-aviation-bg/50 text-[10px] tracking-widest text-aviation-muted font-sans font-semibold uppercase">
                    <th className="px-5 py-4">CITY</th>
                    <th className="px-5 py-4">STATION NAME</th>
                    <th className="px-5 py-4">IATA/ICAO</th>
                    <th className="px-5 py-4 text-center">OUTBOUNDS TODAY</th>
                    <th className="px-5 py-4 text-center">INBOUNDS TODAY</th>
                    <th className="px-5 py-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {regionalHubs.map(ap => {
                    const isFav = favorites.includes(ap.iata);
                    const deps = flightsList.filter(f => f.departure.iata === ap.iata).length;
                    const arrs = flightsList.filter(f => f.arrival.iata === ap.iata).length;

                    return (
                      <tr 
                        key={ap.iata}
                        className="border-b border-aviation-border/60 hover:bg-aviation-accent-subtle/30 focus:bg-aviation-accent-subtle/20 transition-colors duration-150 font-sans"
                      >
                        <td className="px-5 py-4 font-bold flex items-center gap-2 text-aviation-text">
                          {ap.city}
                          {isFav && <Star size={12} fill="currentColor" className="text-amber-500" />}
                        </td>
                        <td className="px-5 py-4 text-aviation-muted font-medium">{ap.name}</td>
                        <td className="px-5 py-4 font-semibold text-aviation-accent">{ap.iata} / {ap.icao}</td>
                        <td className="px-5 py-4 font-bold text-center text-aviation-text">{deps}</td>
                        <td className="px-5 py-4 font-bold text-center text-aviation-text">{arrs}</td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => navigate(`/airports/${ap.iata}`)}
                            className="px-3.5 py-1.5 bg-aviation-bg hover:bg-aviation-accent hover:text-white border border-aviation-border hover:border-aviation-accent text-[10px] font-bold rounded-md cursor-pointer transition-all duration-150 btn-animate shadow-sm text-aviation-text"
                          >
                            OPEN
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
