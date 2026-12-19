import type { Forecast, WeatherLocation } from '@/domain/types';
import {
  forecastCacheKey,
  forecastHour,
  isForecastFresh,
  resolveWeatherState,
  weatherConditionDisplay,
  weatherConditionFromWmo,
  type ForecastRequest,
  type WeatherStateInput,
} from '@/domain/weather';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const now = new Date('2026-12-19T15:00:00Z');
const location: WeatherLocation = { name: 'Coquimbo, Chile', latitude: -29.95, longitude: -71.34 };

function forecast(fetchedAt: Date): Forecast {
  return {
    condition: 'clear',
    temperatureC: 22,
    precipitationProbability: 10,
    forecastHour: new Date('2026-12-20T13:00:00Z'),
    fetchedAt,
  };
}

function input(overrides: Partial<WeatherStateInput> = {}): WeatherStateInput {
  return {
    event: { startsAt: new Date(now.getTime() + DAY), weatherLocation: location },
    now,
    cached: null,
    isOnline: true,
    request: { status: 'idle' },
    ...overrides,
  };
}

describe('forecastHour', () => {
  it('trunca a la hora en UTC', () => {
    expect(forecastHour(new Date('2026-12-20T13:45:30.500Z'))).toEqual(
      new Date('2026-12-20T13:00:00Z'),
    );
  });

  it('no cambia un inicio que ya está en la hora exacta', () => {
    expect(forecastHour(new Date('2026-12-20T13:00:00Z'))).toEqual(
      new Date('2026-12-20T13:00:00Z'),
    );
  });

  it('no modifica la fecha original', () => {
    const startsAt = new Date('2026-12-20T13:45:00Z');
    forecastHour(startsAt);
    expect(startsAt.toISOString()).toBe('2026-12-20T13:45:00.000Z');
  });
});

describe('forecastCacheKey', () => {
  const hour = new Date('2026-12-20T13:00:00Z');

  it('redondea las coordenadas a 2 decimales y usa la hora en ISO UTC', () => {
    expect(forecastCacheKey(-29.95312, -71.33876, hour)).toBe(
      '-29.95:-71.34:2026-12-20T13:00:00.000Z',
    );
  });

  it('da la misma clave para coordenadas que redondean igual', () => {
    expect(forecastCacheKey(-29.951, -71.339, hour)).toBe(forecastCacheKey(-29.949, -71.341, hour));
  });

  it('no genera "-0.00" para valores cercanos a cero', () => {
    expect(forecastCacheKey(-0.001, 0.001, hour)).toBe('0.00:0.00:2026-12-20T13:00:00.000Z');
  });
});

describe('isForecastFresh', () => {
  it('está vigente con menos de 1 hora', () => {
    expect(isForecastFresh({ fetchedAt: new Date(now.getTime() - HOUR + 1) }, now)).toBe(true);
  });

  it('vence exactamente a la hora', () => {
    expect(isForecastFresh({ fetchedAt: new Date(now.getTime() - HOUR) }, now)).toBe(false);
  });
});

describe('resolveWeatherState', () => {
  it('no_location si el evento no tiene ubicación', () => {
    expect(
      resolveWeatherState(
        input({ event: { startsAt: new Date(now.getTime() + DAY), weatherLocation: null } }),
      ),
    ).toEqual({ kind: 'no_location' });
  });

  it('no_location tiene prioridad aunque el evento ya haya comenzado', () => {
    expect(
      resolveWeatherState(
        input({ event: { startsAt: new Date(now.getTime() - DAY), weatherLocation: null } }),
      ),
    ).toEqual({ kind: 'no_location' });
  });

  it('started exactamente en startsAt', () => {
    expect(
      resolveWeatherState(
        input({ event: { startsAt: new Date(now.getTime()), weatherLocation: location } }),
      ),
    ).toEqual({ kind: 'started' });
  });

  it('started si el evento ya pasó, aunque haya caché vigente', () => {
    expect(
      resolveWeatherState(
        input({
          event: { startsAt: new Date(now.getTime() - HOUR), weatherLocation: location },
          cached: forecast(now),
        }),
      ),
    ).toEqual({ kind: 'started' });
  });

  it('exactamente 7 días no es too_far', () => {
    expect(
      resolveWeatherState(
        input({
          event: { startsAt: new Date(now.getTime() + 7 * DAY), weatherLocation: location },
        }),
      ),
    ).toEqual({ kind: 'loading' });
  });

  it('too_far con más de 7 días', () => {
    expect(
      resolveWeatherState(
        input({
          event: { startsAt: new Date(now.getTime() + 7 * DAY + 1), weatherLocation: location },
        }),
      ),
    ).toEqual({ kind: 'too_far' });
  });

  it('success con caché vigente, aunque no haya conexión', () => {
    const cached = forecast(new Date(now.getTime() - 30 * 60 * 1000));
    expect(resolveWeatherState(input({ cached, isOnline: false }))).toEqual({
      kind: 'success',
      forecast: cached,
    });
  });

  it('offline sin caché', () => {
    expect(resolveWeatherState(input({ isOnline: false }))).toEqual({
      kind: 'offline',
      staleForecast: null,
    });
  });

  it('offline muestra la caché vencida si existe', () => {
    const stale = forecast(new Date(now.getTime() - 3 * HOUR));
    expect(resolveWeatherState(input({ cached: stale, isOnline: false }))).toEqual({
      kind: 'offline',
      staleForecast: stale,
    });
  });

  it.each<ForecastRequest>([{ status: 'idle' }, { status: 'pending' }])(
    'loading con conexión y consulta %o',
    (request) => {
      expect(resolveWeatherState(input({ request }))).toEqual({ kind: 'loading' });
    },
  );

  it('loading si la caché está vencida y hay conexión', () => {
    expect(
      resolveWeatherState(input({ cached: forecast(new Date(now.getTime() - 2 * HOUR)) })),
    ).toEqual({ kind: 'loading' });
  });

  it('success con la respuesta de la API', () => {
    const fresh = forecast(now);
    expect(resolveWeatherState(input({ request: { status: 'success', forecast: fresh } }))).toEqual(
      {
        kind: 'success',
        forecast: fresh,
      },
    );
  });

  it('too_far si la respuesta no trae la hora del evento', () => {
    expect(resolveWeatherState(input({ request: { status: 'success', forecast: null } }))).toEqual({
      kind: 'too_far',
    });
  });

  it('error si la consulta falla', () => {
    expect(resolveWeatherState(input({ request: { status: 'error' } }))).toEqual({ kind: 'error' });
  });
});

describe('weatherConditionFromWmo', () => {
  it.each([
    [0, 'clear'],
    [1, 'partly_cloudy'],
    [2, 'partly_cloudy'],
    [3, 'cloudy'],
    [45, 'fog'],
    [48, 'fog'],
    [51, 'drizzle'],
    [57, 'drizzle'],
    [61, 'rain'],
    [67, 'rain'],
    [71, 'snow'],
    [77, 'snow'],
    [86, 'snow'],
    [80, 'showers'],
    [82, 'showers'],
    [95, 'thunderstorm'],
    [99, 'thunderstorm'],
    [4, 'unknown'],
    [100, 'unknown'],
  ])('código %i → %s', (code, condition) => {
    expect(weatherConditionFromWmo(code)).toBe(condition);
  });
});

describe('weatherConditionDisplay', () => {
  it('devuelve la etiqueta en español y el ícono', () => {
    expect(weatherConditionDisplay('clear')).toEqual({ label: 'Despejado', icon: 'weather-sunny' });
    expect(weatherConditionDisplay('showers')).toEqual({
      label: 'Chubascos',
      icon: 'weather-pouring',
    });
    expect(weatherConditionDisplay('unknown').icon).toBe('help-circle-outline');
  });
});
