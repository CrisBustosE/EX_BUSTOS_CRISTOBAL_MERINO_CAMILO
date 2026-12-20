import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Forecast, WeatherCondition } from '@/domain/types';

// Caché persistente de pronósticos (docs/2_DOMAIN.md §3.5 y §7.2). Complementa la caché en
// memoria de TanStack Query: sobrevive a cerrar la app y permite mostrar el último
// pronóstico sin conexión. No va por usuario porque los pronósticos son datos públicos.

/** Clave de AsyncStorage donde se guarda la caché. */
export const FORECAST_CACHE_STORAGE_KEY = 'forecastCache';

const HOUR_MS = 60 * 60 * 1000;

type StoredForecast = {
  condition: WeatherCondition;
  temperatureC: number;
  precipitationProbability: number;
  forecastHour: string;
  fetchedAt: string;
};

type StoredCache = Record<string, StoredForecast>;

async function readAll(): Promise<StoredCache> {
  try {
    const raw = await AsyncStorage.getItem(FORECAST_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as StoredCache) : {};
  } catch {
    // Un valor corrupto no debe romper el detalle del evento: se trata como caché vacía.
    return {};
  }
}

function toForecast(stored: StoredForecast): Forecast {
  return {
    condition: stored.condition,
    temperatureC: stored.temperatureC,
    precipitationProbability: stored.precipitationProbability,
    forecastHour: new Date(stored.forecastHour),
    fetchedAt: new Date(stored.fetchedAt),
  };
}

/**
 * Lee el pronóstico guardado para una clave (`forecastCacheKey`), vigente o vencido.
 * Quien lo usa decide con `isForecastFresh` si sigue vigente.
 */
export async function readForecastCache(key: string): Promise<Forecast | null> {
  const stored = (await readAll())[key];
  return stored ? toForecast(stored) : null;
}

/** Guarda o reemplaza el pronóstico de una clave. */
export async function writeForecastCache(key: string, forecast: Forecast): Promise<void> {
  const cache = await readAll();
  cache[key] = {
    condition: forecast.condition,
    temperatureC: forecast.temperatureC,
    precipitationProbability: forecast.precipitationProbability,
    forecastHour: forecast.forecastHour.toISOString(),
    fetchedAt: forecast.fetchedAt.toISOString(),
  };
  await AsyncStorage.setItem(FORECAST_CACHE_STORAGE_KEY, JSON.stringify(cache));
}

/**
 * Elimina las entradas cuya `forecastHour` ya pasó (la hora completa terminó), para que la
 * caché no crezca sin límite. Se llama al abrir la app. Ver docs/2_DOMAIN.md §7.2.
 * Devuelve cuántas entradas eliminó.
 */
export async function pruneForecastCache(now: Date = new Date()): Promise<number> {
  const cache = await readAll();
  const keys = Object.keys(cache);
  const kept: StoredCache = {};
  for (const key of keys) {
    const entry = cache[key];
    if (new Date(entry.forecastHour).getTime() + HOUR_MS > now.getTime()) {
      kept[key] = entry;
    }
  }
  const removed = keys.length - Object.keys(kept).length;
  if (removed > 0) {
    await AsyncStorage.setItem(FORECAST_CACHE_STORAGE_KEY, JSON.stringify(kept));
  }
  return removed;
}
