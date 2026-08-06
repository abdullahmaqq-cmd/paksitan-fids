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

  // Estimate schedule times from update timestamp since real-time endpoint focuses on active telemetry
  const baseTimeMs = (lf.updated || Math.floor(Date.now() / 1000)) * 1000;
  const departureTime = new Date(baseTimeMs - 35 * 60000).toISOString();
  const arrivalTime = new Date(baseTimeMs + 50 * 60000).toISOString();

  // Smart landing detection:
  // Overwrite status to 'landed' if the plane is within 15km of the arrival airport, and altitude/speed are low or null.
  let flightStatus = lf.status === 'en-route' ? 'active' : lf.status || 'scheduled';
  
  if (lf.lat && lf.lng && arrInfo?.coords) {
    const distToDestination = getDistanceKm([lf.lat, lf.lng], arrInfo.coords);
    const isAtDestination = distToDestination < 15; // Within 15km of destination center
    const isStationary = (!lf.speed || lf.speed < 80);
    
    if (isAtDestination && isStationary) {
      flightStatus = 'landed';
    }
  }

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
      terminal: '—',
      gate: '—',
      scheduled: departureTime,
      estimated: departureTime,
      delay: 0,
      coordinates: depInfo?.coords || null
    },
    arrival: {
      airport: arrInfo?.name || lf.arr_icao || 'Not Available',
      city: arrInfo?.city || lf.arr_iata || '—',
      timezone: 'GMT+5',
      iata: lf.arr_iata || '—',
      icao: lf.arr_icao || '—',
      terminal: '—',
      gate: '—',
      scheduled: arrivalTime,
      estimated: arrivalTime,
      delay: 0,
      coordinates: arrInfo?.coords || null
    },
    aircraft: {
      model: lf.aircraft_icao || lf.reg_number || 'Not Available'
    },
    flight_status: flightStatus,
    live: lf.lat && lf.lng ? {
      latitude: lf.lat,
      longitude: lf.lng,
      altitude: lf.alt || null,
      speed: lf.speed || null,
      updated: new Date(baseTimeMs).toISOString(),
      is_ground: flightStatus === 'landed'
    } : null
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
    // 1. General Homepage Query: Fetch departures and arrivals for KHI, LHE, and ISB in parallel
    if (isGeneralQuery) {
      const hubs = ['KHI', 'LHE', 'ISB'];
      const requests = [];

      hubs.forEach(iata => {
        // Departures
        requests.push((async () => {
          try {
            const res = await axios.get(BASE_URL + '/flights', {
              params: { api_key: apiKey, limit: 30, dep_iata: iata },
              timeout: 10000
            });
            return res.data?.response || [];
          } catch (e) {
            return [];
          }
        })());

        // Arrivals
        requests.push((async () => {
          try {
            const res = await axios.get(BASE_URL + '/flights', {
              params: { api_key: apiKey, limit: 30, arr_iata: iata },
              timeout: 10000
            });
            return res.data?.response || [];
          } catch (e) {
            return [];
          }
        })());
      });

      const results = await Promise.all(requests);
      const combinedFlights = results.flat();

      // Deduplicate flights
      const seen = new Set();
      const uniqueFlights = combinedFlights.filter(f => {
        const fid = f.flight_iata || `${f.airline_iata || ''}${f.flight_number || ''}`;
        if (!fid || seen.has(fid)) return false;
        seen.add(fid);
        return true;
      });

      return {
        data: uniqueFlights.map(normalizeLiveFlight),
        isDemoMode: false
      };
    }

    // 2. FIDS Airport Directory Board Query: Fetch BOTH departures & arrivals for the specified airport
    if (params.airport_iata) {
      const code = params.airport_iata.toUpperCase();
      try {
        const [depRes, arrRes] = await Promise.all([
          axios.get(BASE_URL + '/flights', {
            params: { api_key: apiKey, limit: 50, dep_iata: code },
            timeout: 10000
          }),
          axios.get(BASE_URL + '/flights', {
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

        return {
          data: unique.map(normalizeLiveFlight),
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
      apiParams.flight_iata = params.flight_iata.split(/[-/]/)[0].toUpperCase().trim();
    } else if (params.dep_iata) {
      apiParams.dep_iata = params.dep_iata.toUpperCase();
    } else if (params.arr_iata) {
      apiParams.arr_iata = params.arr_iata.toUpperCase();
    }

    const response = await axios.get(BASE_URL + '/flights', {
      params: apiParams,
      timeout: 10000
    });

    if (response.data && response.data.error) {
      console.warn("AirLabs API returned error. Switching to Demo Mode:", response.data.error.message);
      return {
        data: getDemoFilteredFlights(params),
        isDemoMode: true,
        apiError: response.data.error.message
      };
    }

    const rawData = response.data?.response || [];
    return {
      data: rawData.map(normalizeLiveFlight),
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
