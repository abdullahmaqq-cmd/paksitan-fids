import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useFlightQuery } from '../hooks/useFlightQuery';
import { useSettings } from '../features/settings/SettingsContext';
import { FlightStatusBadge } from '../components/Common/Badge';
import { FlightDetailSkeleton } from '../components/Common/Loader';
import { ArrowLeft, MapPin, Plane, Clock, Gauge, Navigation, AlertCircle } from 'lucide-react';
import { getAirportCoords } from '../constants/airports';

// Spherical interpolation to calculate beautiful curved geodesic lines between airports
const getGeodesicPoints = (start, end, steps = 40) => {
  if (!start || !end) return [];
  const points = [];
  const [lat1, lng1] = start;
  const [lat2, lng2] = end;

  // Convert to radians
  const rLat1 = (lat1 * Math.PI) / 180;
  const rLng1 = (lng1 * Math.PI) / 180;
  const rLat2 = (lat2 * Math.PI) / 180;
  const rLng2 = (lng2 * Math.PI) / 180;

  // Distance on sphere
  const d = 2 * Math.asin(
    Math.sqrt(
      Math.sin((rLat1 - rLat2) / 2) ** 2 +
      Math.cos(rLat1) * Math.cos(rLat2) * Math.sin((rLng1 - rLng2) / 2) ** 2
    )
  );

  // If points are very close, return straight line
  if (d < 0.01) {
    return [start, end];
  }

  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(rLat1) * Math.cos(rLng1) + B * Math.cos(rLat2) * Math.cos(rLng2);
    const y = A * Math.cos(rLat1) * Math.sin(rLng1) + B * Math.cos(rLat2) * Math.sin(rLng2);
    const z = A * Math.sin(rLat1) + B * Math.sin(rLat2);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * 180 / Math.PI;
    const lng = Math.atan2(y, x) * 180 / Math.PI;
    points.push([lat, lng]);
  }
  return points;
};

export const FlightDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme, reduceMotion } = useSettings();
  const [animatedPath, setAnimatedPath] = useState([]);

  // Fetch the specific flight details
  const { data: flightsData, isLoading, isError } = useFlightQuery(id ? { flight_iata: id } : {}, {
    staleTime: 20000 // Cache for 20s
  });

  const getCoreFlightCode = (code) => {
    if (!code) return '';
    return code.split(/[-/]/)[0].toUpperCase().trim();
  };

  const flights = flightsData?.data || [];
  const flight = flights.find(f => {
    const coreFid = getCoreFlightCode(f.flight_id);
    const coreIata = getCoreFlightCode(f.flight?.iata);
    const coreSearch = getCoreFlightCode(id);
    return (coreFid && coreFid === coreSearch) || (coreIata && coreIata === coreSearch);
  });

  // Set default coordinates if live coordinates are missing
  const depCoords = flight?.departure?.coordinates || getAirportCoords(flight?.departure?.iata, [24.9065, 67.1608]); // KHI default fallback
  const arrCoords = flight?.arrival?.coordinates || getAirportCoords(flight?.arrival?.iata, [31.5216, 74.4036]); // LHE default fallback
  const geodesicPath = React.useMemo(() => getGeodesicPoints(depCoords, arrCoords), [depCoords[0], depCoords[1], arrCoords[0], arrCoords[1]]);

  useEffect(() => {
    if (geodesicPath.length === 0) return;
    if (reduceMotion) {
      setAnimatedPath(geodesicPath);
      return;
    }

    setAnimatedPath([]);
    let index = 0;
    const interval = setInterval(() => {
      setAnimatedPath(prev => {
        // Double check index boundary in async loop callback
        if (index >= geodesicPath.length) {
          clearInterval(interval);
          return prev;
        }
        return [...prev, geodesicPath[index]];
      });
      index++;
    }, 15); // Draws path smoothly
    return () => clearInterval(interval);
  }, [flight?.flight_id, reduceMotion, geodesicPath]);

  const midPoint = [
    (depCoords[0] + arrCoords[0]) / 2,
    (depCoords[1] + arrCoords[1]) / 2
  ];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-6">
        <FlightDetailSkeleton />
      </div>
    );
  }

  if (isError || !flight) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-aviation-card border border-aviation-border rounded-lg text-center space-y-4 text-aviation-text">
        <AlertCircle size={32} className="mx-auto text-red-500" />
        <h1 className="text-lg font-bold font-sans">Flight ID Not Found</h1>
        <p className="text-xs text-aviation-muted">
          We could not resolve tracking records for flight code "{id}". It may have landed or departed out of radar coverage.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-aviation-accent hover:bg-aviation-accentHover text-aviation-bg font-sans font-bold text-xs rounded transition-colors cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // custom styling classes for map tiles in different themes
  const mapTileClass =
    theme === 'radar'
      ? 'radar-map-tiles'
      : theme === 'cockpit'
        ? 'dark-map-tiles'
        : 'day-map-tiles';

  // Custom DivIcon for start/end airports (clean circle beacons)
  const createAirportIcon = (label) => L.divIcon({
    html: `<div class="flex flex-col items-center select-none pointer-events-none">
      <div class="w-3 h-3 bg-aviation-bg border-2 border-aviation-accent rounded-full shadow-lg"></div>
      <span class="mt-1 px-1 py-0.5 bg-aviation-card border border-aviation-border text-[8px] font-technical font-bold rounded">${label}</span>
    </div>`,
    className: 'airport-beacon-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 6]
  });

  // Custom DivIcon for tracking plane (inline SVG)
  const createPlaneIcon = () => {
    // Calculate heading angle based on path vectors
    const dLat = arrCoords[0] - depCoords[0];
    const dLng = arrCoords[1] - depCoords[1];
    const heading = Math.round((Math.atan2(dLng, dLat) * 180) / Math.PI) - 45;

    return L.divIcon({
      html: `<div style="transform: rotate(${heading}deg); color: var(--av-accent);" class="drop-shadow-lg">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.8-.2-1.6.2-1.8 1-.2.8.2 1.6 1 1.8l7.8 2.6-3.8 3.8-3.4-.6c-.5-.1-1.1.1-1.4.5l-.5.5c-.3.3-.3.8 0 1.1l3 3c.3.3.8.3 1.1 0l.5-.5c.4-.3.6-.9.5-1.4l-.6-3.4 3.8-3.8 2.6 7.8c.2.8 1 1.2 1.8 1 .8-.2 1.2-1 1-1.8z"/>
        </svg>
      </div>`,
      className: 'plane-tracker-icon',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  // Build the dynamic timeline stages based on flight status
  const getTimelineStages = () => {
    const status = flight.flight_status?.toLowerCase();

    if (status === 'cancelled') {
      return [
        { label: 'SCHEDULED', done: true },
        { label: 'FLIGHT CANCELLED', current: true, error: true }
      ];
    }

    const stages = [
      { label: 'SCHEDULED', match: ['scheduled', 'check_in', 'boarding', 'gate_closed', 'active', 'landed'] },
      { label: 'BOARDING', match: ['boarding', 'gate_closed', 'active', 'landed'] },
      { label: 'DEPARTED', match: ['gate_closed', 'active', 'landed'] },
      { label: 'EN ROUTE', match: ['active', 'landed'] },
      { label: 'ARRIVED', match: ['landed'] }
    ];

    return stages.map(stage => {
      const isDone = stage.match.includes(status);
      const isCurrent = (status === 'scheduled' && stage.label === 'SCHEDULED') ||
        (status === 'boarding' && stage.label === 'BOARDING') ||
        (status === 'gate_closed' && stage.label === 'DEPARTED') ||
        (status === 'active' && stage.label === 'EN ROUTE') ||
        (status === 'landed' && stage.label === 'ARRIVED');

      return {
        label: stage.label,
        done: isDone && !isCurrent,
        current: isCurrent
      };
    });
  };

  const formatDetailTime = (isoString) => {
    if (!isoString) return '—';
    const date = new Date(isoString);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())} PKT`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 space-y-8 text-aviation-text flex-grow flex flex-col justify-start">

      {flightsData?.apiError && (
        <div className="bg-amber-500/[0.04] border border-amber-500/20 text-amber-800 rounded-lg p-4 flex items-start gap-3.5 text-xs select-none">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-900">Live Radar Feed Restricted (API Limit Reached)</p>
            <p className="text-aviation-muted font-medium leading-relaxed select-text">
              {flightsData.apiError}. The flight telemetry dashboard has automatically activated its local simulated tracking backup.
            </p>
          </div>
        </div>
      )}

      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-aviation-muted hover:text-aviation-text cursor-pointer transition-colors duration-150 py-2 px-4 bg-white border border-aviation-border rounded-md shadow-subtle btn-animate"
        >
          <ArrowLeft size={14} />
          Back to Terminal
        </button>
      </div>

      {/* Main Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-aviation-border pb-6 select-none">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold font-sans tracking-tight">Track Flight {flight.flight.iata}</h1>
            <FlightStatusBadge status={flight.flight_status} />
          </div>
          <p className="text-xs text-aviation-muted font-sans uppercase tracking-wider">
            Operated by {flight.airline.name} • Aircraft: {flight.aircraft.model || 'Not Available'}
          </p>
        </div>
      </div>

      {/* Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Side: Route and Map */}
        <div className="lg:col-span-2 space-y-8">

          {/* FIDS Route Display */}
          <div className="bg-white border border-aviation-border rounded-lg p-8 select-none shadow-subtle">
            <div className="flex justify-between items-center py-6">

              {/* Origin */}
              <div className="space-y-1.5 text-left">
                <span className="block text-[10px] text-aviation-muted font-bold tracking-wider uppercase">Origin Station</span>
                <span className="block text-4xl font-bold text-aviation-accent">{flight.departure.iata}</span>
                <span className="block text-sm font-semibold text-aviation-text">{flight.departure.city}</span>
                <span className="block text-xs text-aviation-muted max-w-[150px] truncate">{flight.departure.airport}</span>
              </div>

              {/* Path connector icon */}
              <div className="flex-grow flex flex-col items-center px-4 relative max-w-[180px]">
                <span className="text-[10px] font-sans font-semibold text-aviation-accent mb-2 uppercase tracking-widest animate-pulse">
                  {flight.flight_status === 'active' ? 'EN ROUTE' : 'SECTOR'}
                </span>
                <div className="w-full flex items-center justify-center relative">
                  <div className="h-[1px] w-full bg-aviation-border absolute"></div>
                  <div className="p-2 rounded-full bg-aviation-bg border border-aviation-border text-aviation-accent z-10 shadow-sm">
                    <Plane size={14} className="transform -rotate-45" />
                  </div>
                </div>
              </div>

              {/* Destination */}
              <div className="space-y-1.5 text-right font-sans">
                <span className="block text-[10px] text-aviation-muted font-bold tracking-wider uppercase">Destination Station</span>
                <span className="block text-4xl font-bold text-aviation-accent">{flight.arrival.iata}</span>
                <span className="block text-sm font-semibold text-aviation-text">{flight.arrival.city}</span>
                <span className="block text-xs text-aviation-muted max-w-[150px] truncate ml-auto">{flight.arrival.airport}</span>
              </div>

            </div>

            {/* Scheduled Timings Grid */}
            <div className="grid grid-cols-2 gap-6 border-t border-aviation-border/60 pt-6 text-xs uppercase font-sans">
              <div className="space-y-0.5">
                <span className="block text-[10px] text-aviation-muted font-semibold tracking-wider">Scheduled Departure</span>
                <span className="font-semibold text-sm text-aviation-text">{formatDetailTime(flight.departure.scheduled)}</span>
                {flight.departure.delay > 0 && (
                  <span className="block text-[10px] text-red-500 font-bold mt-1">
                    DELAY: +{flight.departure.delay}m
                  </span>
                )}
              </div>
              <div className="text-right space-y-0.5">
                <span className="block text-[10px] text-aviation-muted font-semibold tracking-wider">Scheduled Arrival</span>
                <span className="font-semibold text-sm text-aviation-text">{formatDetailTime(flight.arrival.scheduled)}</span>
                {flight.arrival.delay > 0 && (
                  <span className="block text-[10px] text-red-500 font-bold mt-1">
                    DELAY: +{flight.arrival.delay}m
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Leaflet Tracking Map */}
          <div className="bg-white border border-aviation-border rounded-xl p-3 h-[420px] relative overflow-hidden select-none shadow-subtle">

            <div className="absolute top-6 left-6 z-[400] px-3 py-1.5 bg-white/90 backdrop-blur-md border border-aviation-border text-[10px] font-sans font-semibold text-aviation-accent rounded-md uppercase tracking-wider shadow-sm">
              ATC RADAR TRACKER
            </div>

            <MapContainer
              center={midPoint}
              zoom={5.5}
              scrollWheelZoom={false}
              className="w-full h-full rounded-lg"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />

              {/* Origin Beacon */}
              <Marker position={depCoords} icon={createAirportIcon(flight.departure.iata)}>
                <Popup>
                  <div className="text-xs font-sans">
                    <strong>{flight.departure.city}</strong><br />
                    {flight.departure.airport}
                  </div>
                </Popup>
              </Marker>

              {/* Destination Beacon */}
              <Marker position={arrCoords} icon={createAirportIcon(flight.arrival.iata)}>
                <Popup>
                  <div className="text-xs font-sans">
                    <strong>{flight.arrival.city}</strong><br />
                    {flight.arrival.airport}
                  </div>
                </Popup>
              </Marker>

              {/* Geodesic Track line */}
              <Polyline
                positions={animatedPath}
                color="var(--av-accent)"
                opacity={0.8}
                weight={2.5}
              />

              {/* Live Plane Marker (renders only if flight is Active and coordinates exist) */}
              {flight.flight_status === 'active' && flight.live && (
                <Marker
                  position={[flight.live.latitude, flight.live.longitude]}
                  icon={createPlaneIcon()}
                >
                  <Popup>
                    <div className="text-xs font-sans">
                      <strong>FLIGHT {flight.flight.iata}</strong><br />
                      ALT: {flight.live.altitude} FT<br />
                      SPD: {flight.live.speed} KTS
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>

        </div>

        {/* Right Side: Telemetry Specs & Timeline */}
        <div className="space-y-8">

          {/* Dynamic Flight Timeline */}
          <div className="bg-white border border-aviation-border rounded-lg p-6 space-y-6 shadow-subtle select-none">
            <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted border-b border-aviation-border/60 pb-3">
              Flight Timeline
            </h2>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-aviation-border">
              {getTimelineStages().map((stage, idx) => (
                <div key={idx} className="relative flex items-start gap-4">
                  {/* Timeline circle point */}
                  <div className={`
                    absolute -left-[21px] mt-1.5 w-2.5 h-2.5 rounded-full border-2 bg-white transition-colors duration-200
                    ${stage.error
                      ? 'border-red-500 bg-red-500/20'
                      : stage.current
                        ? 'border-aviation-accent bg-aviation-accent animate-pulse scale-125 shadow-sm'
                        : stage.done
                          ? 'border-aviation-accent bg-aviation-accent/25'
                          : 'border-aviation-border bg-white'}
                  `}></div>

                  <div className="space-y-0.5">
                    <span className={`
                      block text-xs font-bold font-sans tracking-wide
                      ${stage.error
                        ? 'text-red-500'
                        : stage.current
                          ? 'text-aviation-accent font-semibold'
                          : stage.done
                            ? 'text-aviation-text font-medium'
                            : 'text-aviation-muted'}
                    `}>
                      {stage.label}
                    </span>
                    {stage.current && (
                      <span className="block text-[9px] text-aviation-accent font-semibold uppercase tracking-wider animate-pulse leading-none mt-0.5">
                        Active Phase
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Telemetry parameters */}
          <div className="bg-white border border-aviation-border rounded-lg p-6 space-y-6 shadow-subtle font-sans">
            <h2 className="text-xs font-bold font-sans uppercase tracking-widest text-aviation-muted border-b border-aviation-border/60 pb-3">
              Instrument Telemetry
            </h2>

            {flight.live ? (
              <div className="space-y-4 text-xs select-text">
                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-3">
                  <div className="flex items-center gap-1.5 text-aviation-muted font-medium">
                    <Gauge size={14} />
                    <span>GROUND SPEED:</span>
                  </div>
                  <span className="font-bold text-aviation-text">{flight.live.speed || '—'} KTS</span>
                </div>

                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-3">
                  <div className="flex items-center gap-1.5 text-aviation-muted font-medium">
                    <Navigation size={14} className="transform rotate-45" />
                    <span>ALTITUDE:</span>
                  </div>
                  <span className="font-bold text-aviation-text">{flight.live.altitude ? `${flight.live.altitude.toLocaleString()} FT` : '—'}</span>
                </div>

                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-3">
                  <div className="flex items-center gap-1.5 text-aviation-muted font-medium">
                    <MapPin size={14} />
                    <span>LATITUDE:</span>
                  </div>
                  <span className="font-bold text-aviation-text">{flight.live.latitude ? `${flight.live.latitude}° N` : '—'}</span>
                </div>

                <div className="flex justify-between items-center border-b border-aviation-border/40 pb-3">
                  <div className="flex items-center gap-1.5 text-aviation-muted font-medium">
                    <MapPin size={14} />
                    <span>LONGITUDE:</span>
                  </div>
                  <span className="font-bold text-aviation-text">{flight.live.longitude ? `${flight.live.longitude}° E` : '—'}</span>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 text-aviation-muted font-medium">
                    <Clock size={14} />
                    <span>LAST RADAR SYNC:</span>
                  </div>
                  <span className="font-semibold text-aviation-text text-[11px]">
                    {flight.live.updated ? new Date(flight.live.updated).toLocaleTimeString() : '—'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 px-4 text-center border border-dashed border-aviation-border rounded-lg bg-aviation-bg/30 space-y-2.5 select-none">
                <div className="inline-flex p-2.5 rounded-full bg-aviation-accent-subtle text-aviation-accent">
                  <Clock size={16} />
                </div>
                <p className="text-xs font-bold text-aviation-text uppercase tracking-wider">
                  {flight.flight_status === 'scheduled' 
                    ? 'Radar Link Offline' 
                    : flight.flight_status === 'landed' 
                      ? 'Radar Session Closed' 
                      : 'Telemetry Unavailable'}
                </p>
                <p className="text-[10px] text-aviation-muted leading-relaxed font-medium">
                  {flight.flight_status === 'scheduled' 
                    ? 'Aircraft is currently scheduled at the gate. Real-time ADSB telemetry will activate upon takeoff.' 
                    : flight.flight_status === 'landed' 
                      ? 'The aircraft has landed and arrived at the terminal gate. Active radar logs are finalized.' 
                      : 'This flight is currently out of live radar coverage area or in passive tracking mode.'}
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
