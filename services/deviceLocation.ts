import * as Location from 'expo-location';

import { reverseGeocodedToLocation } from '@/domain/geocoding';
import type { WeatherLocation } from '@/domain/types';

// GPS y geocodificador inverso del sistema (expo-location). La UI decide cuándo mostrar el
// Dialog explicativo antes de pedir el permiso (docs/4_DESIGN.md §7.7).

/** Tiempo máximo para obtener la posición. */
export const POSITION_TIMEOUT_MS = 15_000;

/**
 * Estado del permiso de ubicación en primer plano:
 * - `undetermined`: nunca se pidió; se puede mostrar el diálogo del sistema.
 * - `denied`: se negó, pero el sistema aún puede volver a preguntar.
 * - `blocked`: se negó y el sistema ya no pregunta; solo se activa desde Ajustes.
 */
export type LocationPermission = 'granted' | 'undetermined' | 'denied' | 'blocked';

function toPermission(response: Location.LocationPermissionResponse): LocationPermission {
  if (response.granted) return 'granted';
  if (response.status === Location.PermissionStatus.UNDETERMINED) return 'undetermined';
  return response.canAskAgain ? 'denied' : 'blocked';
}

/** Consulta el permiso sin mostrar nada al usuario. */
export async function getLocationPermission(): Promise<LocationPermission> {
  return toPermission(await Location.getForegroundPermissionsAsync());
}

/** Muestra el diálogo del sistema (si todavía puede) y devuelve el resultado. */
export async function requestLocationPermission(): Promise<LocationPermission> {
  return toPermission(await Location.requestForegroundPermissionsAsync());
}

/** Causa de un fallo al obtener la ubicación actual. */
export type DeviceLocationErrorKind = 'services_disabled' | 'timeout' | 'unavailable';

/** Error al obtener la ubicación actual, con su causa. */
export class DeviceLocationError extends Error {
  readonly kind: DeviceLocationErrorKind;

  constructor(kind: DeviceLocationErrorKind) {
    super(`No se pudo obtener la ubicación: ${kind}`);
    this.name = 'DeviceLocationError';
    this.kind = kind;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new DeviceLocationError('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Posición actual con su nombre legible. Requiere el permiso ya concedido. Si el
 * geocodificador falla (por ejemplo, sin conexión), el nombre son las coordenadas.
 */
export async function getCurrentLocation(): Promise<WeatherLocation> {
  if (!(await Location.hasServicesEnabledAsync())) {
    throw new DeviceLocationError('services_disabled');
  }

  let position: Location.LocationObject;
  try {
    position = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      POSITION_TIMEOUT_MS,
    );
  } catch (error) {
    if (error instanceof DeviceLocationError) throw error;
    throw new DeviceLocationError('unavailable');
  }

  const coords = { latitude: position.coords.latitude, longitude: position.coords.longitude };
  let address: Location.LocationGeocodedAddress | null = null;
  try {
    [address = null] = await Location.reverseGeocodeAsync(coords);
  } catch {
    address = null;
  }
  return reverseGeocodedToLocation(address, coords);
}
