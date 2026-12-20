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

/** Dirección que devuelve el geocodificador inverso del sistema (solo los campos que se usan). */
export type ReverseGeocodedAddress = {
  city?: string | null;
  district?: string | null;
  subregion?: string | null;
  region?: string | null;
  country?: string | null;
};

/**
 * Convierte la posición del GPS y su dirección (geocodificador del sistema) en la ubicación
 * para el clima: `"{comuna o ciudad}, {región}, {país}"`, sin partes vacías ni repetidas
 * seguidas. Si no hay dirección, usa las coordenadas con 2 decimales, porque el nombre no
 * puede quedar vacío. Ver docs/2_DOMAIN.md §4.1.
 */
export function reverseGeocodedToLocation(
  address: ReverseGeocodedAddress | null,
  coords: { latitude: number; longitude: number },
): WeatherLocation {
  const locality = [address?.city, address?.subregion, address?.district].find(
    (part) => (part?.trim() ?? '') !== '',
  );
  const parts: string[] = [];
  for (const part of [locality, address?.region, address?.country]) {
    const text = part?.trim() ?? '';
    if (text !== '' && parts[parts.length - 1] !== text) parts.push(text);
  }
  const name =
    parts.length > 0
      ? parts.join(', ')
      : `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`;
  return { name, latitude: coords.latitude, longitude: coords.longitude };
}
