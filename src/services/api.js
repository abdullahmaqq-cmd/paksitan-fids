import axios from 'axios';
import { generateDemoFlights } from './demoFlightProvider';
import { resolveAirportInfo } from '../constants/airports';

const BASE_URL = '/api'; // Routed through local dev proxy to bypass CORS restrictions.

/**
 * Calculates the Haversine distance in kilometers between two GPS coordinates.
 */
const getDistanceKm = (coords1, coords2) => {
  if (!coords1 || !coords2) return Infinity;
  const [lat1, lon1] = coords1;
  const [lat2, lon2] = coords2;
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * Normalizes live flight objects from AirLabs to match our UI data structure
 * to ensure consistency across live and demo data.
 */
const normalizeLiveFlight = (lf) => {
  const depInfo = resolveAirportInfo(lf.dep_iata);
  const arrInfo = resolveAirportInfo(lf.arr_iata);

  // Map known airline codes to official names
  const airlineName = lf.airline_iata === 'PK' ? 'Pakistan International Airlines' : 
                      lf.airline_iata === '9P' ? 'Fly Jinnah' :
                      lf.airline_iata === 'PA' ? 'Airblue' :
                      lf.airline_iata === 'PF' ? 'AirSial' :
                      lf.airline_iata === 'ER' ? 'Serene Air' : `${lf.airline_iata || '—'} Airlines`;

  const parseLocalTime = (timeStr) => {
    if (!timeStr) return null;
    try {
      // timeStr format YYYY-MM-DD HH:mm
      const date = new Date(timeStr.replace(' ', 'T'));
      return date.toISOString();
    } catch {
      return null;
    }
  };

  // Estimate schedule times from update timestamp since real-time endpoint focuses on active telemetry
  const baseTimeMs = (lf.updated || Math.floor(Date.now() / 1000)) * 1000;
  
  const departureTime = parseLocalTime(lf.dep_time) || new Date(baseTimeMs - 35 * 60000).toISOString();
  const arrivalTime = parseLocalTime(lf.arr_time) || new Date(baseTimeMs + 50 * 60000).toISOString();
  
  const departureEst = parseLocalTime(lf.dep_estimated) || departureTime;
  const arrivalEst = parseLocalTime(lf.arr_estimated) || arrivalTime;

  // Smart landing detection:
  // Overwrite status to 'landed' if the plane is within 15km of the arrival airport, and altitude/speed are low or null.
  let flightStatus = lf.status === 'en-route' ? 'active' : lf.status || 'scheduled';
  
  // Time-based auto-landing override
  const nowTime = Date.now();
  if (new Date(arrivalEst).getTime() < nowTime) {
    flightStatus = 'landed';
  }

  if (lf.lat && lf.lng && arrInfo?.coords) {
    const distToDestination = getDistanceKm([lf.lat, lf.lng], arrInfo.coords);
    const isAtDestination = distToDestination < 15; // Within 15km of destination center
    const isStationary = (!lf.speed || lf.speed < 80);
    
    if (isAtDestination && isStationary) {
      flightStatus = 'landed';
    }
  }

  const isLanded = flightStatus === 'landed';
  const isPreDeparture = ['scheduled', 'check_in', 'boarding', 'gate_closed'].includes(flightStatus);
  
  let liveCoords = null;
  if (isLanded) {
    liveCoords = arrInfo?.coords || (lf.lat && lf.lng ? [lf.lat, lf.lng] : null);
  } else if (isPreDeparture) {
    liveCoords = depInfo?.coords || (lf.lat && lf.lng ? [lf.lat, lf.lng] : null);
  } else if (lf.lat && lf.lng) {
    liveCoords = [lf.lat, lf.lng];
  } else if (flightStatus === 'active' && depInfo?.coords && arrInfo?.coords) {
    // Interpolate live coordinates based on dep/arr times if live telemetry coordinates are missing (for Schedules FIDS)
    const depT = new Date(departureTime).getTime();
    const arrT = new Date(arrivalTime).getTime();
    const total = arrT - depT;
    const elapsed = Date.now() - depT;
    const progress = Math.min(1.0, Math.max(0.0, elapsed / (total || 1)));
    
    liveCoords = [
      depInfo.coords[0] + (arrInfo.coords[0] - depInfo.coords[0]) * progress,
      depInfo.coords[1] + (arrInfo.coords[1] - depInfo.coords[1]) * progress
    ];
  }

  const liveObj = liveCoords ? {
    latitude: liveCoords[0],
    longitude: liveCoords[1],
    altitude: isLanded || isPreDeparture ? 0 : (lf.alt || null),
    speed: isLanded || isPreDeparture ? 0 : (lf.speed || null),
    updated: new Date(baseTimeMs).toISOString(),
    is_ground: isLanded || isPreDeparture || (lf.alt === 0 || lf.speed === 0)
  } : null;

  return {
    flight_id: lf.flight_iata || `${lf.airline_iata || ''}${lf.flight_number || ''}`,
    flight: {
      number: lf.flight_number || '—',
      iata: lf.flight_iata || '—',
      icao: lf.flight_icao || '—'
    },
    airline: {
      name: airlineName,
      iata: lf.airline_iata || '—',
      icao: lf.airline_icao || '—'
    },
    departure: {
      airport: depInfo?.name || lf.dep_icao || 'Not Available',
      city: depInfo?.city || lf.dep_iata || '—',
      timezone: 'GMT+5',
      iata: lf.dep_iata || '—',
      icao: lf.dep_icao || '—',
      terminal: lf.dep_terminal || '—',
      gate: lf.dep_gate || '—',
      scheduled: departureTime,
      estimated: departureEst,
      delay: lf.dep_delay || 0,
      coordinates: depInfo?.coords || null
    },
    arrival: {
      airport: arrInfo?.name || lf.arr_icao || 'Not Available',
      city: arrInfo?.city || lf.arr_iata || '—',
      timezone: 'GMT+5',
      iata: lf.arr_iata || '—',
      icao: lf.arr_icao || '—',
      terminal: lf.arr_terminal || '—',
      gate: lf.arr_gate || '—',
      scheduled: arrivalTime,
      estimated: arrivalEst,
      delay: lf.arr_delay || 0,
      coordinates: arrInfo?.coords || null
    },
    aircraft: {
      model: lf.aircraft_icao || lf.reg_number || 'Not Available'
    },
    flight_status: flightStatus,
    live: liveObj
  };
};

/**
 * Primary API query function. Routes requests either to AirLabs API (if key is set)
 * or to the flightSimulator demo engine (fallback).
 */
export const fetchFlights = async (params = {}) => {
  const apiKey = import.meta.env.VITE_AIRLABS_API_KEY || '';

  // If no API Key is available, automatically switch to Demo Mode (fallback)
  if (!apiKey) {
    return {
      data: getDemoFilteredFlights(params),
      isDemoMode: true
    };
  }

  const isGeneralQuery = !params.flight_iata && !params.airport_iata && !params.dep_iata && !params.arr_iata && !params.query;

  try {
    // 1. General Homepage Query: Fetch all flights within Pakistan's bounding box in a single query
    if (isGeneralQuery) {
      try {
        const res = await axios.get(BASE_URL + '/flights', {
          params: {
            api_key: apiKey,
            bbox: '23.5,60.5,37.0,78.0', // SW Lat, SW Long, NE Lat, NE Long for Pakistan
            limit: 100
          },
          timeout: 10000
        });

        const rawFlights = res.data?.response || [];
        const apiFlights = rawFlights.map(normalizeLiveFlight);
        
        // Merge landed flights from demo mode
        const demoLanded = getDemoFilteredFlights(params).filter(f => f.flight_status === 'landed');
        const apiIds = new Set(apiFlights.map(f => f.flight_id));
        const filteredDemoLanded = demoLanded.filter(f => !apiIds.has(f.flight_id));

        return {
          data: [...apiFlights, ...filteredDemoLanded],
          isDemoMode: false
        };
      } catch (err) {
        console.warn(`AirLabs general airspace query failed:`, err.message);
        return {
          data: getDemoFilteredFlights(params),
          isDemoMode: true,
          apiError: err.message
        };
      }
    }

    // 2. FIDS Airport Directory Board Query: Fetch BOTH departures & arrivals for the specified airport using schedules
    if (params.airport_iata) {
      const code = params.airport_iata.toUpperCase();
      try {
        const [depRes, arrRes] = await Promise.all([
          axios.get(BASE_URL + '/schedules', {
            params: { api_key: apiKey, limit: 50, dep_iata: code },
            timeout: 10000
          }),
          axios.get(BASE_URL + '/schedules', {
            params: { api_key: apiKey, limit: 50, arr_iata: code },
            timeout: 10000
          })
        ]);

        const combined = [...(depRes.data?.response || []), ...(arrRes.data?.response || [])];
        const seen = new Set();
        const unique = combined.filter(f => {
          const fid = f.flight_iata || `${f.airline_iata || ''}${f.flight_number || ''}`;
          if (!fid || seen.has(fid)) return false;
          seen.add(fid);
          return true;
        });

        // Merge landed flights from demo mode
        const demoLanded = getDemoFilteredFlights(params).filter(f => f.flight_status === 'landed');
        const apiFlights = unique.map(normalizeLiveFlight);
        const apiIds = new Set(apiFlights.map(f => f.flight_id));
        const filteredDemoLanded = demoLanded.filter(f => !apiIds.has(f.flight_id));

        return {
          data: [...apiFlights, ...filteredDemoLanded],
          isDemoMode: false
        };
      } catch (err) {
        console.warn(`AirLabs airport FIDS query failed for ${code}:`, err.message);
        return {
          data: getDemoFilteredFlights(params),
          isDemoMode: true,
          apiError: err.message
        };
      }
    }

    // 3. Filtered/Specific Queries (e.g., flight code details lookups)
    const apiParams = {
      api_key: apiKey,
      limit: 100
    };

    if (params.flight_iata) {
      const code = params.flight_iata.split(/[-/]/)[0].toUpperCase().trim();
      if (/^\d+$/.test(code)) {
        apiParams.flight_number = code;
      } else {
        apiParams.flight_iata = code;
      }
    } else if (params.dep_iata) {
      apiParams.dep_iata = params.dep_iata.toUpperCase();
    } else if (params.arr_iata) {
      apiParams.arr_iata = params.arr_iata.toUpperCase();
    }

    let rawData = [];
    let apiError = null;

    try {
      // Try flights live telemetry endpoint first
      const response = await axios.get(BASE_URL + '/flights', {
        params: apiParams,
        timeout: 10000
      });

      if (response.data && response.data.response && response.data.response.length > 0) {
        rawData = response.data.response;
      } else {
        // Telemetry returned empty or wasn't active, fallback to schedules
        const schedResponse = await axios.get(BASE_URL + '/schedules', {
          params: apiParams,
          timeout: 10000
        });
        if (schedResponse.data && schedResponse.data.response) {
          rawData = schedResponse.data.response;
        } else if (schedResponse.data && schedResponse.data.error) {
          apiError = schedResponse.data.error.message;
        }
      }
    } catch (err) {
      // Try schedules as a complete fallback in case of error (e.g., flight is not active)
      try {
        const schedResponse = await axios.get(BASE_URL + '/schedules', {
          params: apiParams,
          timeout: 10000
        });
        if (schedResponse.data && schedResponse.data.response) {
          rawData = schedResponse.data.response;
        } else {
          apiError = err.message;
        }
      } catch (schedErr) {
        apiError = schedErr.message || err.message;
      }
    }

    if (apiError && rawData.length === 0) {
      console.warn("AirLabs API returned error. Switching to Demo Mode:", apiError);
      return {
        data: getDemoFilteredFlights(params),
        isDemoMode: true,
        apiError: apiError
      };
    }

    // Merge landed flights from demo mode
    const demoLanded = getDemoFilteredFlights(params).filter(f => f.flight_status === 'landed');
    const apiFlights = rawData.map(normalizeLiveFlight);
    const apiIds = new Set(apiFlights.map(f => f.flight_id));
    const filteredDemoLanded = demoLanded.filter(f => !apiIds.has(f.flight_id));

    return {
      data: [...apiFlights, ...filteredDemoLanded],
      isDemoMode: false
    };

  } catch (error) {
    console.error("AirLabs Request failed. Falling back to Demo Mode:", error.message);
    return {
      data: getDemoFilteredFlights(params),
      isDemoMode: true,
      apiError: error.message || 'Network Error'
    };
  }
};

/**
 * Filters the simulated dataset based on active query params
 */
const getDemoFilteredFlights = (params) => {
  const allFlights = generateDemoFlights();

  return allFlights.filter(flight => {
    // Filter by flight code
    if (params.flight_iata) {
      const searchCode = params.flight_iata.split(/[-/]/)[0].toUpperCase().trim();
      const codeMatches = flight.flight.iata.toUpperCase().includes(searchCode) ||
        flight.flight.number.toUpperCase().includes(searchCode);
      if (!codeMatches) return false;
    }

    // Filter by airport code (acts as departure OR arrival hub)
    if (params.airport_iata) {
      const apt = params.airport_iata.toUpperCase();
      if (flight.departure.iata !== apt && flight.arrival.iata !== apt) return false;
    }

    // Filter by departure specific code
    if (params.dep_iata) {
      if (flight.departure.iata !== params.dep_iata.toUpperCase()) return false;
    }

    // Filter by arrival specific code
    if (params.arr_iata) {
      if (flight.arrival.iata !== params.arr_iata.toUpperCase()) return false;
    }

    // Filter by general query string (homepage multi-criteria search)
    if (params.query) {
      const q = params.query.toUpperCase();
      const match =
        flight.flight.iata.toUpperCase().includes(q) ||
        flight.airline.name.toUpperCase().includes(q) ||
        flight.departure.iata.toUpperCase().includes(q) ||
        flight.departure.icao.toUpperCase().includes(q) ||
        flight.departure.city.toUpperCase().includes(q) ||
        flight.arrival.iata.toUpperCase().includes(q) ||
        flight.arrival.icao.toUpperCase().includes(q) ||
        flight.arrival.city.toUpperCase().includes(q);

      if (!match) return false;
    }

    return true;
  });
};
