import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetInfo } from '@react-native-community/netinfo';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { Event, Forecast } from '@/domain/types';
import { forecastCacheKey, forecastHour } from '@/domain/weather';
import { useForecast } from '@/hooks/useForecast';
import { readForecastCache, writeForecastCache } from '@/services/forecastCache';
import { fetchForecast } from '@/services/openMeteo';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-community/netinfo', () => ({ useNetInfo: jest.fn() }));
jest.mock('@/services/openMeteo', () => ({ fetchForecast: jest.fn() }));

const fetchForecastMock = jest.mocked(fetchForecast);
const useNetInfoMock = jest.mocked(useNetInfo);

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const location = { name: 'Coquimbo, Chile', latitude: -29.95, longitude: -71.34 };

function eventIn(ms: number, withLocation = true): Pick<Event, 'startsAt' | 'weatherLocation'> {
  return {
    startsAt: new Date(Date.now() + ms),
    weatherLocation: withLocation ? location : null,
  };
}

function forecastFor(event: Pick<Event, 'startsAt'>, fetchedAt: Date): Forecast {
  return {
    condition: 'clear',
    temperatureC: 24,
    precipitationProbability: 10,
    forecastHour: forecastHour(event.startsAt),
    fetchedAt,
  };
}

function keyOf(event: Pick<Event, 'startsAt'>): string {
  return forecastCacheKey(location.latitude, location.longitude, forecastHour(event.startsAt));
}

function setOnline(isConnected: boolean | null) {
  useNetInfoMock.mockReturnValue({ isConnected } as ReturnType<typeof useNetInfo>);
}

function render(event: Pick<Event, 'startsAt' | 'weatherLocation'>) {
  // gcTime infinito: sin él, cada consulta deja un temporizador de 5 minutos que impide
  // que Jest termine.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useForecast(event), { wrapper });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  fetchForecastMock.mockReset();
  setOnline(true);
});

describe('useForecast: estados sin petición a la API', () => {
  it('no_location', async () => {
    const { result } = await render(eventIn(DAY, false));
    expect(result.current.state).toEqual({ kind: 'no_location' });
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });

  it('started', async () => {
    const { result } = await render(eventIn(-HOUR));
    await waitFor(() => expect(result.current.state).toEqual({ kind: 'started' }));
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });

  it('too_far: un evento a más de 7 días no genera ninguna petición', async () => {
    const { result } = await render(eventIn(8 * DAY));
    await waitFor(() => expect(result.current.state).toEqual({ kind: 'too_far' }));
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });

  it('offline sin caché', async () => {
    setOnline(false);
    const { result } = await render(eventIn(DAY));
    await waitFor(() =>
      expect(result.current.state).toEqual({ kind: 'offline', staleForecast: null }),
    );
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });

  it('offline con caché vencida la muestra', async () => {
    setOnline(false);
    const event = eventIn(DAY);
    const stale = forecastFor(event, new Date(Date.now() - 3 * HOUR));
    await writeForecastCache(keyOf(event), stale);

    const { result } = await render(event);
    await waitFor(() =>
      expect(result.current.state).toEqual({ kind: 'offline', staleForecast: stale }),
    );
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });

  it('success desde la caché vigente, sin petición', async () => {
    const event = eventIn(DAY);
    const fresh = forecastFor(event, new Date(Date.now() - 10 * 60 * 1000));
    await writeForecastCache(keyOf(event), fresh);

    const { result } = await render(event);
    await waitFor(() => expect(result.current.state).toEqual({ kind: 'success', forecast: fresh }));
    expect(fetchForecastMock).not.toHaveBeenCalled();
  });
});

describe('useForecast: con petición a la API', () => {
  it('loading y luego success, y guarda el pronóstico en la caché', async () => {
    const event = eventIn(DAY);
    const fetched = forecastFor(event, new Date());
    fetchForecastMock.mockResolvedValue(fetched);

    const { result } = await render(event);
    expect(result.current.state).toEqual({ kind: 'loading' });
    await waitFor(() =>
      expect(result.current.state).toEqual({ kind: 'success', forecast: fetched }),
    );

    expect(fetchForecastMock).toHaveBeenCalledTimes(1);
    expect(fetchForecastMock.mock.calls[0][0]).toMatchObject({
      latitude: location.latitude,
      longitude: location.longitude,
      hour: forecastHour(event.startsAt),
    });
    await expect(readForecastCache(keyOf(event))).resolves.toEqual(fetched);
  });

  it('pide de nuevo si la caché está vencida', async () => {
    const event = eventIn(DAY);
    await writeForecastCache(keyOf(event), forecastFor(event, new Date(Date.now() - 2 * HOUR)));
    fetchForecastMock.mockResolvedValue(forecastFor(event, new Date()));

    const { result } = await render(event);
    await waitFor(() => expect(result.current.state.kind).toBe('success'));
    expect(fetchForecastMock).toHaveBeenCalledTimes(1);
  });

  it('too_far si la respuesta no trae la hora del evento', async () => {
    fetchForecastMock.mockResolvedValue(null);
    const { result } = await render(eventIn(6 * DAY));
    await waitFor(() => expect(result.current.state).toEqual({ kind: 'too_far' }));
  });

  it('error y luego success al reintentar', async () => {
    const event = eventIn(DAY);
    const fetched = forecastFor(event, new Date());
    fetchForecastMock.mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(fetched);

    const { result } = await render(event);
    await waitFor(() => expect(result.current.state).toEqual({ kind: 'error' }));

    await act(async () => {
      result.current.retry();
    });
    await waitFor(() =>
      expect(result.current.state).toEqual({ kind: 'success', forecast: fetched }),
    );
    expect(fetchForecastMock).toHaveBeenCalledTimes(2);
  });

  it('con conexión desconocida (null) consulta igual', async () => {
    setOnline(null);
    const event = eventIn(DAY);
    fetchForecastMock.mockResolvedValue(forecastFor(event, new Date()));
    const { result } = await render(event);
    await waitFor(() => expect(result.current.state.kind).toBe('success'));
  });
});
