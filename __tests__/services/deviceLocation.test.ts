import * as Location from 'expo-location';

import {
  DeviceLocationError,
  LAST_KNOWN_MAX_AGE_MS,
  POSITION_TIMEOUT_MS,
  getCurrentLocation,
  getLocationPermission,
  requestLocationPermission,
} from '@/services/deviceLocation';

jest.mock('expo-location', () => ({
  PermissionStatus: { GRANTED: 'granted', UNDETERMINED: 'undetermined', DENIED: 'denied' },
  Accuracy: { Balanced: 3, High: 4 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));

const mocked = jest.mocked(Location);

function permission(status: string, granted: boolean, canAskAgain: boolean) {
  return { status, granted, canAskAgain, expires: 'never' } as Location.LocationPermissionResponse;
}

const position = { coords: { latitude: -29.9533, longitude: -71.3436 } } as Location.LocationObject;

beforeEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
  mocked.hasServicesEnabledAsync.mockResolvedValue(true);
  mocked.getCurrentPositionAsync.mockResolvedValue(position);
  mocked.getLastKnownPositionAsync.mockResolvedValue(null);
  mocked.reverseGeocodeAsync.mockResolvedValue([
    { city: 'Coquimbo', region: 'Coquimbo', country: 'Chile' } as Location.LocationGeocodedAddress,
  ]);
});

describe('permiso de ubicación', () => {
  it.each([
    [permission('granted', true, true), 'granted'],
    [permission('undetermined', false, true), 'undetermined'],
    [permission('denied', false, true), 'denied'],
    [permission('denied', false, false), 'blocked'],
  ])('%o → %s', async (response, expected) => {
    mocked.getForegroundPermissionsAsync.mockResolvedValue(response);
    mocked.requestForegroundPermissionsAsync.mockResolvedValue(response);
    await expect(getLocationPermission()).resolves.toBe(expected);
    await expect(requestLocationPermission()).resolves.toBe(expected);
  });
});

describe('getCurrentLocation', () => {
  it('devuelve la posición con su nombre legible', async () => {
    await expect(getCurrentLocation()).resolves.toEqual({
      name: 'Coquimbo, Chile',
      latitude: -29.9533,
      longitude: -71.3436,
    });
    expect(mocked.getCurrentPositionAsync).toHaveBeenCalledWith({ accuracy: 4 });
    expect(mocked.getLastKnownPositionAsync).not.toHaveBeenCalled();
  });

  it('si el geocodificador falla, usa las coordenadas como nombre', async () => {
    mocked.reverseGeocodeAsync.mockRejectedValue(new Error('sin red'));
    await expect(getCurrentLocation()).resolves.toMatchObject({ name: '-29.95, -71.34' });
  });

  it('falla con services_disabled si la ubicación del dispositivo está apagada', async () => {
    mocked.hasServicesEnabledAsync.mockResolvedValue(false);
    await expect(getCurrentLocation()).rejects.toMatchObject({ kind: 'services_disabled' });
    expect(mocked.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it('si el GPS falla, usa la última posición reciente', async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error('gps'));
    mocked.getLastKnownPositionAsync.mockResolvedValue(position);
    await expect(getCurrentLocation()).resolves.toMatchObject({ name: 'Coquimbo, Chile' });
    expect(mocked.getLastKnownPositionAsync).toHaveBeenCalledWith({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
    });
  });

  it('si la última posición también falla, conserva el error original', async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error('gps'));
    mocked.getLastKnownPositionAsync.mockRejectedValue(new Error('sin datos'));
    await expect(getCurrentLocation()).rejects.toMatchObject({ kind: 'unavailable' });
  });

  it('falla con unavailable si el GPS da error', async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error('gps'));
    await expect(getCurrentLocation()).rejects.toMatchObject({ kind: 'unavailable' });
  });

  it('falla con timeout si el GPS no responde a tiempo', async () => {
    jest.useFakeTimers();
    mocked.getCurrentPositionAsync.mockReturnValue(new Promise(() => undefined));
    const promise = getCurrentLocation();
    const assertion = expect(promise).rejects.toBeInstanceOf(DeviceLocationError);
    await Promise.resolve();
    await jest.advanceTimersByTimeAsync(POSITION_TIMEOUT_MS);
    await assertion;
    await expect(promise).rejects.toMatchObject({ kind: 'timeout' });
  });
});
