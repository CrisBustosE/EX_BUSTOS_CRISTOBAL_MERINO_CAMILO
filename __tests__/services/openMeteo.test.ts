import {
  OpenMeteoError,
  REQUEST_TIMEOUT_MS,
  fetchForecast,
  searchPlaces,
} from '@/services/openMeteo';

const hour = new Date('2026-12-20T13:00:00Z');
const now = new Date('2026-12-19T15:00:00Z');

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

const forecastBody = {
  hourly: {
    time: ['2026-12-20T12:00', '2026-12-20T13:00', '2026-12-20T14:00'],
    temperature_2m: [21.2, 23.6, 24.1],
    precipitation_probability: [5, 12, 30],
    weather_code: [0, 2, 61],
  },
};

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = jest.fn();
  global.fetch = fetchMock;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('fetchForecast', () => {
  it('pide los parámetros de docs/3_STACK.md §3.4', async () => {
    fetchMock.mockResolvedValue(jsonResponse(forecastBody));
    await fetchForecast({ latitude: -29.95, longitude: -71.34, hour, now });

    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '-29.95',
      longitude: '-71.34',
      hourly: 'temperature_2m,precipitation_probability,weather_code',
      timezone: 'GMT',
      forecast_days: '8',
    });
  });

  it('devuelve el pronóstico de la hora del evento, redondeado', async () => {
    fetchMock.mockResolvedValue(jsonResponse(forecastBody));
    await expect(
      fetchForecast({ latitude: -29.95, longitude: -71.34, hour, now }),
    ).resolves.toEqual({
      condition: 'partly_cloudy',
      temperatureC: 24,
      precipitationProbability: 12,
      forecastHour: hour,
      fetchedAt: now,
    });
  });

  it('devuelve null si la hora no viene en la respuesta (too_far)', async () => {
    fetchMock.mockResolvedValue(jsonResponse(forecastBody));
    const later = new Date('2026-12-28T13:00:00Z');
    await expect(
      fetchForecast({ latitude: -29.95, longitude: -71.34, hour: later, now }),
    ).resolves.toBeNull();
  });

  it('falla con error http si la respuesta no es 2xx', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: true }, 500));
    await expect(fetchForecast({ latitude: 0, longitude: 0, hour })).rejects.toMatchObject({
      kind: 'http',
    });
  });

  it('falla con error network si fetch no puede conectar', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(fetchForecast({ latitude: 0, longitude: 0, hour })).rejects.toMatchObject({
      kind: 'network',
    });
  });

  it('falla con error timeout a los 10 s y cancela la petición', async () => {
    jest.useFakeTimers();
    let receivedSignal: AbortSignal | undefined;
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          receivedSignal = init.signal ?? undefined;
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );

    const promise = fetchForecast({ latitude: 0, longitude: 0, hour });
    const assertion = expect(promise).rejects.toMatchObject({ kind: 'timeout' });
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS);
    await assertion;
    expect(receivedSignal?.aborted).toBe(true);
  });

  it('no espera los 10 s si la cancela quien la pidió', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );
    const promise = fetchForecast({ latitude: 0, longitude: 0, hour, signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.not.toBeInstanceOf(OpenMeteoError);
  });

  it('falla con invalid_response si no trae datos horarios', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await expect(fetchForecast({ latitude: 0, longitude: 0, hour })).rejects.toMatchObject({
      kind: 'invalid_response',
    });
  });
});

describe('searchPlaces', () => {
  it('pide resultados en español y los convierte', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        results: [
          {
            name: 'Coquimbo',
            admin1: 'Coquimbo',
            country: 'Chile',
            latitude: -29.95,
            longitude: -71.34,
          },
          { name: 'Isla', latitude: 1, longitude: 2 },
        ],
      }),
    );

    const results = await searchPlaces(' Coquimbo ');
    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(url.searchParams.get('name')).toBe('Coquimbo');
    expect(url.searchParams.get('language')).toBe('es');
    expect(results).toEqual([
      {
        name: 'Coquimbo',
        admin1: 'Coquimbo',
        country: 'Chile',
        latitude: -29.95,
        longitude: -71.34,
      },
      { name: 'Isla', admin1: null, country: '', latitude: 1, longitude: 2 },
    ]);
  });

  it('devuelve una lista vacía si no hay resultados', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await expect(searchPlaces('zzzz')).resolves.toEqual([]);
  });
});
