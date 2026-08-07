import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useFlightQuery } from '../hooks/useFlightQuery';
import { useSettings } from '../features/settings/SettingsContext';
import { FlightStatusBadge } from '../components/Common/Badge';
import { FidsTableSkeleton } from '../components/Common/Loader';
import { PAKISTANI_AIRPORTS } from '../constants/airports';
import { Search, RotateCw, AlertCircle, Layout, Filter, Calendar } from 'lucide-react';

export const Flights = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { density, homeAirport } = useSettings();

  // Read params from URL to persist state
  const urlAirport = searchParams.get('airport') || homeAirport;
  const urlType = searchParams.get('type') || 'departures'; // departures or arrivals
  const urlSearch = searchParams.get('q') || '';
  const urlStatus = searchParams.get('status') || 'all';

  const [activeAirport, setActiveAirport] = useState(urlAirport);
  const [activeTab, setActiveTab] = useState(urlType);
  const [filterQuery, setFilterQuery] = useState(urlSearch);
  const [activeStatusFilter, setActiveStatusFilter] = useState(urlStatus);

  // Sync state to search params
  useEffect(() => {
    const params = {};
    if (activeAirport) params.airport = activeAirport;
    if (activeTab) params.type = activeTab;
    if (filterQuery) params.q = filterQuery;
    if (activeStatusFilter !== 'all') params.status = activeStatusFilter;
    setSearchParams(params);
  }, [activeAirport, activeTab, filterQuery, activeStatusFilter, setSearchParams]);

  // Sync state when URL params change externally (like clicking links on Home)
  useEffect(() => {
    setActiveAirport(urlAirport);
    setActiveTab(urlType);
    setFilterQuery(urlSearch);
    setActiveStatusFilter(urlStatus);
  }, [urlAirport, urlType, urlSearch, urlStatus]);

  // Query flights based on airport
  const { data: queryData, isLoading, isError, refetch, isFetching } = useFlightQuery(
    { airport_iata: activeAirport },
    {
      refetchInterval: 30000 // Auto-refresh table every 30 seconds
    }
  );

  const rawFlightsList = queryData?.data || [];

  // Filter list depending on tab (departures vs arrivals) and query string
  const filteredFlights = rawFlightsList.filter(flight => {
    // 1. Departures vs Arrivals separation
    if (activeTab === 'departures') {
      if (flight.departure.iata !== activeAirport) return false;
    } else {
      if (flight.arrival.iata !== activeAirport) return false;
    }

    // 2. Status category filter
    if (activeStatusFilter !== 'all') {
      if (flight.flight_status !== activeStatusFilter) return false;
    }

    // 3. Query filters (Airlines, Flight code, Destination, Origin)
    if (filterQuery.trim()) {
      const q = filterQuery.toUpperCase().trim();
      const match = 
        flight.flight.iata.toUpperCase().includes(q) ||
        flight.flight.number.toUpperCase().includes(q) ||
        flight.airline.name.toUpperCase().includes(q) ||
        flight.departure.city.toUpperCase().includes(q) ||
        flight.departure.iata.toUpperCase().includes(q) ||
        flight.arrival.city.toUpperCase().includes(q) ||
        flight.arrival.iata.toUpperCase().includes(q);
      
      if (!match) return false;
    }

    return true;
  });

  const getAirportCity = (iata) => {
    return PAKISTANI_AIRPORTS.find(ap => ap.iata === iata)?.city || iata;
  };

  const getActiveAirportName = () => {
    return PAKISTANI_AIRPORTS.find(ap => ap.iata === activeAirport)?.name || 'Pakistani Airport';
  };

  const formatFidsTime = (isoString) => {
    if (!isoString) return '—';
    const date = new Date(isoString);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())} PKT`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-8 text-aviation-text flex-grow flex flex-col justify-start">
      
      {queryData?.apiError && (
        <div className="bg-amber-500/[0.04] border border-amber-500/20 text-amber-800 rounded-lg p-4 flex items-start gap-3.5 text-xs select-none">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-900">
              {queryData.apiError.toLowerCase().includes('limit') || queryData.apiError.toLowerCase().includes('quota') || queryData.apiError.toLowerCase().includes('key')
                ? 'Live Radar Feed Restricted (API Limit Reached)'
                : 'Live Radar Feed Offline (Network/Server Connection Issue)'}
            </p>
            <p className="text-aviation-muted font-medium leading-relaxed select-text">
              {queryData.apiError}. The flight telemetry dashboard has automatically activated its local simulated tracking backup.
            </p>
          </div>
        </div>
      )}

      {/* Top Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-aviation-border pb-6 select-none">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold font-sans tracking-tight flex items-center gap-2.5">
            <Layout size={22} className="text-aviation-accent" />
            Flight Information Display System (FIDS)
          </h1>
          <p className="text-xs text-aviation-muted font-sans uppercase tracking-wider">
            {getActiveAirportName()} • Active Airspace logs
          </p>
        </div>

        {/* Filters control row */}
        <div className="flex flex-wrap items-center gap-4">
          
          {/* Station selector */}
          <div className="flex items-center gap-2 bg-white border border-aviation-border rounded-sm px-3.5 py-2.5 text-xs font-sans shadow-subtle">
            <Filter size={14} className="text-aviation-accent" />
            <label htmlFor="stationSelect" className="text-aviation-muted uppercase text-[10px] font-bold tracking-wider">Station:</label>
            <select
              id="stationSelect"
              value={activeAirport}
              onChange={(e) => setActiveAirport(e.target.value)}
              className="bg-transparent text-aviation-text focus:outline-none cursor-pointer font-semibold"
            >
              {PAKISTANI_AIRPORTS.map(ap => (
                <option key={ap.iata} value={ap.iata} className="bg-white text-aviation-text">
                  {ap.iata} ({ap.city})
                </option>
              ))}
            </select>
          </div>

          {/* Table search filter */}
          <div className="relative shadow-subtle rounded-sm">
            <Search size={15} className="absolute left-3.5 top-3.5 text-aviation-muted" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter flights list..."
              className="pl-10 pr-4 py-2.5 bg-white border border-aviation-border hover:border-aviation-accent/30 focus:border-aviation-accent rounded-sm text-xs font-sans focus:outline-none transition-all duration-150"
            />
          </div>

          {/* Refresh button */}
          <button
            onClick={() => refetch()}
            disabled={isLoading || isFetching}
            className="p-3 bg-white border border-aviation-border hover:border-aviation-accent/30 hover:text-aviation-text rounded-md text-aviation-muted transition-all duration-150 cursor-pointer shadow-subtle btn-animate"
            aria-label="Refresh flights list"
          >
            <RotateCw size={15} className={isFetching ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Tabs Menu (Departures vs Arrivals) */}
      <div className="flex border-b border-aviation-border select-none gap-2">
        <button
          onClick={() => setActiveTab('departures')}
          className={`px-6 py-3.5 border-b-2 font-sans text-xs font-bold tracking-wider transition-all duration-200 cursor-pointer ${
            activeTab === 'departures'
              ? 'border-aviation-accent text-aviation-accent'
              : 'border-transparent text-aviation-muted hover:text-aviation-text'
          }`}
        >
          DEPARTURES
        </button>
        <button
          onClick={() => setActiveTab('arrivals')}
          className={`px-6 py-3.5 border-b-2 font-sans text-xs font-bold tracking-wider transition-all duration-200 cursor-pointer ${
            activeTab === 'arrivals'
              ? 'border-aviation-accent text-aviation-accent'
              : 'border-transparent text-aviation-muted hover:text-aviation-text'
          }`}
        >
          ARRIVALS
        </button>
      </div>

      {/* Status Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 select-none -mt-4 pb-2 border-b border-aviation-border/30">
        <span className="text-[10px] font-sans font-bold text-aviation-muted uppercase tracking-wider mr-1">
          Filter Status:
        </span>
        {[
          { label: 'All Flights', value: 'all' },
          { label: 'Scheduled', value: 'scheduled' },
          { label: 'En Route', value: 'active' },
          { label: 'Landed', value: 'landed' },
          { label: 'Cancelled', value: 'cancelled' }
        ].map((pill) => {
          const isSelected = activeStatusFilter === pill.value;
          return (
            <button
              key={pill.value}
              onClick={() => setActiveStatusFilter(pill.value)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-aviation-accent text-white shadow-sm'
                  : 'bg-white border border-aviation-border text-aviation-muted hover:text-aviation-text hover:border-aviation-border-hover'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Main Flights Board */}
      {isLoading ? (
        <FidsTableSkeleton rowsCount={8} />
      ) : isError ? (
        <div className="p-8 bg-white border border-aviation-border rounded-lg text-center max-w-md mx-auto space-y-4 shadow-subtle">
          <div className="inline-flex p-3 rounded-full bg-red-500/[0.04] text-red-500 border border-red-500/10">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-base font-bold font-sans">Database Query Error</h2>
          <p className="text-xs text-aviation-muted leading-relaxed">
            The flight server returned an invalid response. This usually occurs due to expired API credentials or network disruptions.
          </p>
          <button 
            onClick={() => refetch()}
            className="px-5 py-2.5 bg-aviation-accent hover:bg-aviation-accentHover text-white font-sans font-medium text-xs rounded-md transition-all btn-animate cursor-pointer shadow-sm"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredFlights.length === 0 ? (
        <div className="p-12 bg-white border border-aviation-border rounded-lg text-center max-w-lg mx-auto shadow-subtle space-y-3">
          <div className="inline-flex p-3 rounded-full bg-aviation-accent-subtle text-aviation-accent mb-2">
            <Calendar size={24} />
          </div>
          <h2 className="text-base font-bold font-sans">No Flight Records Found</h2>
          <p className="text-xs text-aviation-muted leading-relaxed max-w-sm mx-auto">
            There are no currently scheduled {activeTab} matching the filters at {getAirportCity(activeAirport)} for the rest of today.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-aviation-border rounded-lg bg-white shadow-subtle custom-scrollbar">
          <table className="w-full text-left border-collapse select-none">
            <thead>
              <tr className="border-b border-aviation-border bg-aviation-bg/50 text-[10px] tracking-widest text-aviation-muted font-sans font-semibold uppercase">
                <th className="px-5 py-4">STATUS</th>
                <th className="px-5 py-4">FLIGHT</th>
                <th className="px-5 py-4">AIRLINE</th>
                <th className="px-5 py-4">{activeTab === 'departures' ? 'DESTINATION' : 'ORIGIN'}</th>
                <th className="px-5 py-4">SCHEDULED</th>
                <th className="px-5 py-4">ESTIMATED</th>
                <th className="px-5 py-4">TERM</th>
                <th className="px-5 py-4">GATE</th>
                <th className="px-5 py-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredFlights.map((flight) => {
                const isDeparture = activeTab === 'departures';
                const mainTime = isDeparture ? flight.departure.scheduled : flight.arrival.scheduled;
                const estTime = isDeparture ? flight.departure.estimated : flight.arrival.estimated;
                const delay = isDeparture ? flight.departure.delay : flight.arrival.delay;
                
                const routeAirportCode = isDeparture ? flight.arrival.iata : flight.departure.iata;
                const routeCity = isDeparture ? flight.arrival.city : flight.departure.city;
                const terminal = isDeparture ? flight.departure.terminal : flight.arrival.terminal;
                const gate = isDeparture ? flight.departure.gate : flight.arrival.gate;

                const isComfortable = density === 'comfortable';

                return (
                  <tr 
                    key={flight.flight_id}
                    onClick={() => navigate(`/flights/${flight.flight_id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/flights/${flight.flight_id}`);
                      }
                    }}
                    tabIndex={0}
                    className="border-b border-aviation-border/60 hover:bg-aviation-accent-subtle/30 focus:bg-aviation-accent-subtle/20 focus:outline-none transition-colors duration-150 text-xs cursor-pointer"
                  >
                    <td className={`px-5 ${isComfortable ? 'py-4.5' : 'py-3'}`}>
                      <FlightStatusBadge status={flight.flight_status} />
                    </td>
                    <td className="px-5 font-semibold tracking-wider text-aviation-text">
                      {flight.flight.iata}
                    </td>
                    <td className="px-5 text-aviation-muted font-sans font-medium">
                      {flight.airline.name}
                    </td>
                    <td className="px-5">
                      <div className="flex items-center gap-1.5 font-sans font-semibold">
                        <span className="text-aviation-accent font-bold">{routeAirportCode}</span>
                        <span className="text-aviation-text truncate max-w-[120px]">{routeCity}</span>
                      </div>
                    </td>
                    <td className="px-5 text-aviation-muted font-medium">
                      {formatFidsTime(mainTime)}
                    </td>
                    <td className="px-5">
                      {delay > 0 ? (
                        <div className="flex flex-col">
                          <span className="text-red-500 font-semibold">{formatFidsTime(estTime)}</span>
                          <span className="text-[9px] text-red-400 font-bold leading-none mt-0.5">+{delay}m DELAY</span>
                        </div>
                      ) : (
                        <span className="text-green-600 font-semibold">{formatFidsTime(mainTime)}</span>
                      )}
                    </td>
                    <td className="px-5 text-aviation-muted font-medium">{terminal || '—'}</td>
                    <td className="px-5 text-aviation-muted font-medium">{gate || '—'}</td>
                    <td className="px-5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/flights/${flight.flight_id}`);
                        }}
                        className="px-3.5 py-1.5 bg-aviation-bg hover:bg-aviation-accent hover:text-white border border-aviation-border hover:border-aviation-accent text-[10px] font-bold rounded-md transition-all duration-150 cursor-pointer btn-animate shadow-sm text-aviation-text"
                      >
                        DETAILS
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
