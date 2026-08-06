import { useQuery } from '@tanstack/react-query';
import { fetchFlights } from '../services/api';

/**
 * Custom hook to query flight information using TanStack Query.
 * Automatically caches results, handles loading/error states, and supports polling intervals.
 * 
 * @param {Object} params - Search criteria (flight_iata, airport_iata, dep_iata, arr_iata, query)
 * @param {Object} options - Query configuration overrides (refetchInterval, enabled, etc.)
 */
export const useFlightQuery = (params = {}, options = {}) => {
  return useQuery({
    queryKey: ['flights', params],
    queryFn: () => fetchFlights(params),
    staleTime: 20000, // Consider data stale after 20 seconds
    gcTime: 5 * 60 * 1000, // Garbage collect query cache after 5 minutes
    refetchOnWindowFocus: false, // Prevent distracting refetches when tabbing back
    ...options
  });
};
