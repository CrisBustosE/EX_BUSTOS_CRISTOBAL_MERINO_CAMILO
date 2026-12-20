import type { Forecast, GeocodingResult } from '@/domain/types';
import { weatherConditionFromWmo } from '@/domain/weather';

// Capa de servicios: la UI nunca llama a Open-Meteo directamente; usa estas funciones a
// través de hooks (docs/3_STACK.md §3.4 y §5).

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

/** Tiempo máximo de espera de una petición a Open-Meteo. Ver docs/2_DOMAIN.md §6.4. */
export const REQUEST_TIMEOUT_MS = 10_000;

/** Causa de un fallo al consultar Open-Meteo. */
export type OpenMeteoErrorKind = 'timeout' | 'network' | 'http' | 'invalid_response';

/** Error de una consulta a Open-Meteo, con su causa. */
export class OpenMeteoError extends Error {
  readonly kind: OpenMeteoErrorKind;

  constructor(kind: OpenMeteoErrorKind, message: string) {
    super(message);
    this.name = 'OpenMeteoError';
    this.kind = kind;
  }
}

/**
 * `fetch` con timeout propio. Si llega `signal` (por ejemplo, el de TanStack Query al
 * desmontar la pantalla), también cancela la petición. Ver docs/3_STACK.md §3.5.
 */
async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new OpenMeteoError('http', `Open-Meteo respondió ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof OpenMeteoError) throw error;
    if (timedOut) {
      throw new OpenMeteoError('timeout', 'Open-Meteo no respondió a tiempo');
    }
    if (signal?.aborted) throw error;
    throw new OpenMeteoError('network', 'No se pudo conectar con Open-Meteo');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

type ForecastResponse = {
  hourly?: {
    time?: string[];
    temperature_2m?: (number | null)[];
    precipitation_probability?: (number | null)[];
    weather_code?: (number | null)[];
  };
};

// Con `timezone=GMT`, Open-Meteo devuelve las horas como "2026-12-20T13:00", sin zona.
function parseGmtHour(time: string): number {
  const hasZone = /([zZ]|[+-]\d{2}:\d{2})$/.test(time);
  return new Date(hasZone ? time : `${time}Z`).getTime();
}

/** Parámetros de `fetchForecast`. */
export type FetchForecastParams = {
  latitude: number;
  longitude: number;
  /** Hora del evento truncada (`forecastHour` de domain/weather.ts). */
  hour: Date;
  signal?: AbortSignal;
  /** Momento de la consulta; se guarda como `fetchedAt`. */
  now?: Date;
};

/**
 * Pide el pronóstico horario de 8 días y devuelve el de la hora del evento.
 * Devuelve `null` si esa hora no viene en la respuesta: según docs/2_DOMAIN.md §6.4 eso
 * es `too_far`, no un error.
 */
export async function fetchForecast({
  latitude,
  longitude,
  hour,
  signal,
  now = new Date(),
}: FetchForecastParams): Promise<Forecast | null> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: 'temperature_2m,precipitation_probability,weather_code',
    timezone: 'GMT',
    forecast_days: '8',
  });
  const data = (await getJson(`${FORECAST_URL}?${params.toString()}`, signal)) as ForecastResponse;
  const hourly = data.hourly;
  if (!hourly?.time) {
    throw new OpenMeteoError('invalid_response', 'Respuesta de pronóstico sin datos horarios');
  }

  const index = hourly.time.findIndex((time) => parseGmtHour(time) === hour.getTime());
  if (index === -1) {
    return null;
  }
  const temperature = hourly.temperature_2m?.[index];
  const code = hourly.weather_code?.[index];
  if (temperature == null || code == null) {
    return null;
  }
  const precipitation = hourly.precipitation_probability?.[index] ?? 0;

  return {
    condition: weatherConditionFromWmo(code),
    temperatureC: Math.round(temperature),
    precipitationProbability: Math.min(100, Math.max(0, Math.round(precipitation))),
    forecastHour: new Date(hour.getTime()),
    fetchedAt: now,
  };
}

type GeocodingResponse = {
  results?: {
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }[];
};

/**
 * Busca comunas o ciudades por nombre en la Geocoding API, con resultados en español.
 * Devuelve una lista vacía si no hay coincidencias.
 */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: '10',
    language: 'es',
    format: 'json',
  });
  const data = (await getJson(
    `${GEOCODING_URL}?${params.toString()}`,
    signal,
  )) as GeocodingResponse;
  return (data.results ?? []).map((result) => ({
    name: result.name,
    admin1: result.admin1 ?? null,
    country: result.country ?? '',
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}
