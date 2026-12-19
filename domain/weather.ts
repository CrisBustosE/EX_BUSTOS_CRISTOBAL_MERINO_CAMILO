import { strings } from '@/constants/strings';
import type { Event, Forecast, WeatherCondition, WeatherState } from '@/domain/types';

const HOUR_MS = 60 * 60 * 1000;

/** Ventana del pronóstico: más allá de 7 días el clima es incierto. Ver docs/2_DOMAIN.md §6.4. */
export const FORECAST_WINDOW_MS = 7 * 24 * HOUR_MS;

/** Vigencia de un pronóstico en caché. Ver docs/2_DOMAIN.md §3.5. */
export const FORECAST_TTL_MS = HOUR_MS;

/**
 * Hora del pronóstico que corresponde al evento: `startsAt` truncado a la hora en UTC.
 * Se trunca en UTC (y no en hora local) porque la Forecast API se consulta con
 * `timezone=GMT`, y así coincide con sus horas aunque la zona tenga desfase de media hora.
 */
export function forecastHour(startsAt: Date): Date {
  const hour = new Date(startsAt.getTime());
  hour.setUTCMinutes(0, 0, 0);
  return hour;
}

function roundCoordinate(value: number): string {
  const rounded = value.toFixed(2);
  // Evita que -0.001 y 0.001 generen claves distintas ("-0.00" y "0.00").
  return rounded === '-0.00' ? '0.00' : rounded;
}

/**
 * Clave de la caché de pronósticos: `"{lat}:{lon}:{forecastHour}"`, con coordenadas
 * redondeadas a 2 decimales y la hora en ISO UTC. Ver docs/2_DOMAIN.md §3.5.
 */
export function forecastCacheKey(latitude: number, longitude: number, hour: Date): string {
  return `${roundCoordinate(latitude)}:${roundCoordinate(longitude)}:${hour.toISOString()}`;
}

/** Indica si un pronóstico en caché sigue vigente (consultado hace menos de 1 hora). */
export function isForecastFresh(forecast: Pick<Forecast, 'fetchedAt'>, now: Date): boolean {
  return now.getTime() - forecast.fetchedAt.getTime() < FORECAST_TTL_MS;
}

/** Estado de la consulta a la Forecast API, tal como lo informa el hook que la hace. */
export type ForecastRequest =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error' }
  // `forecast: null` significa que la respuesta no trae la hora del evento.
  | { status: 'success'; forecast: Forecast | null };

/** Datos que necesita `resolveWeatherState`. */
export type WeatherStateInput = {
  event: Pick<Event, 'startsAt' | 'weatherLocation'>;
  now: Date;
  /** Entrada de la caché para la clave del evento, vigente o vencida. */
  cached: Forecast | null;
  isOnline: boolean;
  request: ForecastRequest;
};

/**
 * Calcula qué muestra la sección de clima del detalle, siguiendo el orden de
 * comprobaciones de docs/2_DOMAIN.md §6.4: ubicación, evento iniciado, ventana de 7 días,
 * caché vigente, conexión y, por último, el resultado de la consulta.
 */
export function resolveWeatherState({
  event,
  now,
  cached,
  isOnline,
  request,
}: WeatherStateInput): WeatherState {
  if (!event.weatherLocation) {
    return { kind: 'no_location' };
  }
  if (event.startsAt.getTime() <= now.getTime()) {
    return { kind: 'started' };
  }
  if (event.startsAt.getTime() > now.getTime() + FORECAST_WINDOW_MS) {
    return { kind: 'too_far' };
  }
  if (cached && isForecastFresh(cached, now)) {
    return { kind: 'success', forecast: cached };
  }
  if (!isOnline) {
    return { kind: 'offline', staleForecast: cached };
  }
  switch (request.status) {
    case 'idle':
    case 'pending':
      return { kind: 'loading' };
    case 'error':
      return { kind: 'error' };
    case 'success':
      // Si la respuesta no trae esa hora, es el borde de la ventana: too_far, no error.
      return request.forecast
        ? { kind: 'success', forecast: request.forecast }
        : { kind: 'too_far' };
  }
}

/**
 * Agrupa un código de clima WMO de Open-Meteo en una `WeatherCondition`.
 * Las variantes congelantes o con granizo se agrupan con su condición base.
 */
export function weatherConditionFromWmo(code: number): WeatherCondition {
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'partly_cloudy';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  if ([80, 81, 82].includes(code)) return 'showers';
  if ([95, 96, 99].includes(code)) return 'thunderstorm';
  return 'unknown';
}

/** Nombre del ícono de MaterialCommunityIcons para cada condición (docs/4_DESIGN.md §7.3). */
export const WEATHER_CONDITION_ICONS = {
  clear: 'weather-sunny',
  partly_cloudy: 'weather-partly-cloudy',
  cloudy: 'weather-cloudy',
  fog: 'weather-fog',
  drizzle: 'weather-partly-rainy',
  rain: 'weather-rainy',
  snow: 'weather-snowy',
  showers: 'weather-pouring',
  thunderstorm: 'weather-lightning-rainy',
  unknown: 'help-circle-outline',
} as const satisfies Record<WeatherCondition, string>;

/** Ícono de MaterialCommunityIcons de una condición. */
export type WeatherConditionIcon = (typeof WEATHER_CONDITION_ICONS)[WeatherCondition];

/** Etiqueta en español e ícono de una condición del clima. */
export function weatherConditionDisplay(condition: WeatherCondition): {
  label: string;
  icon: WeatherConditionIcon;
} {
  return {
    label: strings.weatherCondition[condition],
    icon: WEATHER_CONDITION_ICONS[condition],
  };
}
