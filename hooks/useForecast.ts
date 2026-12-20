import { useNetInfo } from '@react-native-community/netinfo';
import { useQuery } from '@tanstack/react-query';

import type { Event, WeatherState } from '@/domain/types';
import {
  FORECAST_TTL_MS,
  forecastCacheKey,
  forecastHour,
  resolveWeatherState,
  type ForecastRequest,
} from '@/domain/weather';
import { readForecastCache, writeForecastCache } from '@/services/forecastCache';
import { fetchForecast } from '@/services/openMeteo';

/** Resultado de `useForecast`. */
export type UseForecastResult = {
  state: WeatherState;
  /** Vuelve a consultar la API (botón "Reintentar" del estado `error`). */
  retry: () => void;
};

/**
 * Pronóstico de un evento para la sección de clima del detalle.
 *
 * Combina dos cachés: la persistente (AsyncStorage, vigencia de 1 hora) y la de memoria de
 * TanStack Query. Solo llama a Open-Meteo cuando `resolveWeatherState` diría `loading`; por
 * eso nunca hay petición en `no_location`, `started`, `too_far` ni `offline`, ni si la
 * caché sigue vigente. Ver docs/2_DOMAIN.md §6.4 y docs/3_STACK.md §3.5.
 */
export function useForecast(event: Pick<Event, 'startsAt' | 'weatherLocation'>): UseForecastResult {
  const now = new Date();
  const location = event.weatherLocation;
  const hour = forecastHour(event.startsAt);
  const key = location ? forecastCacheKey(location.latitude, location.longitude, hour) : null;

  // Mientras NetInfo no sabe el estado (`null`), se asume conexión: si en realidad no la
  // hay, la consulta falla y se muestra el estado de error con "Reintentar".
  const isOnline = useNetInfo().isConnected !== false;

  const cacheQuery = useQuery({
    queryKey: ['forecastCache', key],
    queryFn: () => (key ? readForecastCache(key) : null),
    enabled: key !== null,
    staleTime: 0,
  });
  const cached = cacheQuery.data ?? null;

  const withoutRequest = resolveWeatherState({
    event,
    now,
    cached,
    isOnline,
    request: { status: 'idle' },
  });
  const shouldFetch = key !== null && cacheQuery.isSuccess && withoutRequest.kind === 'loading';

  const forecastQuery = useQuery({
    queryKey: ['forecast', key],
    queryFn: async ({ signal }) => {
      if (!location || !key) return null;
      const forecast = await fetchForecast({
        latitude: location.latitude,
        longitude: location.longitude,
        hour,
        signal,
      });
      if (forecast) {
        await writeForecastCache(key, forecast);
      }
      return forecast;
    },
    enabled: shouldFetch,
    staleTime: FORECAST_TTL_MS,
    // Sin reintentos automáticos: el reintento es manual, con el botón "Reintentar".
    retry: false,
  });

  let request: ForecastRequest = { status: 'idle' };
  if (forecastQuery.isSuccess) {
    request = { status: 'success', forecast: forecastQuery.data };
  } else if (forecastQuery.isError) {
    request = { status: 'error' };
  } else if (forecastQuery.isFetching) {
    request = { status: 'pending' };
  }

  // Mientras se lee la caché persistente, solo se muestran los estados que no dependen de
  // ella; el resto espera como `loading`.
  const state: WeatherState =
    key !== null && !cacheQuery.isSuccess
      ? withoutRequest.kind === 'offline'
        ? { kind: 'loading' }
        : withoutRequest
      : resolveWeatherState({ event, now, cached, isOnline, request });

  return {
    state,
    retry: () => {
      void forecastQuery.refetch();
    },
  };
}
