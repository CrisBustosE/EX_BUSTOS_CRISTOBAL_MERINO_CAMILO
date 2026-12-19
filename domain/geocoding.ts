import type { GeocodingResult, WeatherLocation } from '@/domain/types';

/**
 * Convierte un resultado de la Geocoding API en la ubicación para el clima del evento.
 * El nombre es `"{name}, {admin1}, {country}"`, omitiendo las partes vacías.
 * Ver docs/2_DOMAIN.md §4.3.
 */
export function geocodingResultToLocation(result: GeocodingResult): WeatherLocation {
  const name = [result.name, result.admin1, result.country]
    .map((part) => part?.trim() ?? '')
    .filter((part) => part !== '')
    .join(', ');
  return { name, latitude: result.latitude, longitude: result.longitude };
}
