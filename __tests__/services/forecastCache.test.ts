import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Forecast } from '@/domain/types';
import {
  FORECAST_CACHE_STORAGE_KEY,
  pruneForecastCache,
  readForecastCache,
  writeForecastCache,
} from '@/services/forecastCache';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function forecast(forecastHour: string): Forecast {
  return {
    condition: 'rain',
    temperatureC: 15,
    precipitationProbability: 80,
    forecastHour: new Date(forecastHour),
    fetchedAt: new Date('2026-12-19T15:00:00Z'),
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('forecastCache', () => {
  it('guarda y lee un pronóstico, con las fechas como Date', async () => {
    const entry = forecast('2026-12-20T13:00:00Z');
    await writeForecastCache('k1', entry);
    await expect(readForecastCache('k1')).resolves.toEqual(entry);
  });

  it('guarda todas las entradas bajo la clave forecastCache', async () => {
    await writeForecastCache('k1', forecast('2026-12-20T13:00:00Z'));
    await writeForecastCache('k2', forecast('2026-12-21T13:00:00Z'));
    const raw = await AsyncStorage.getItem(FORECAST_CACHE_STORAGE_KEY);
    expect(Object.keys(JSON.parse(raw ?? '{}'))).toEqual(['k1', 'k2']);
  });

  it('devuelve null si la clave no existe', async () => {
    await expect(readForecastCache('no-existe')).resolves.toBeNull();
  });

  it('trata un valor corrupto como caché vacía', async () => {
    await AsyncStorage.setItem(FORECAST_CACHE_STORAGE_KEY, '{no es json');
    await expect(readForecastCache('k1')).resolves.toBeNull();
    await writeForecastCache('k1', forecast('2026-12-20T13:00:00Z'));
    await expect(readForecastCache('k1')).resolves.not.toBeNull();
  });

  it('al limpiar elimina las horas terminadas y conserva la hora en curso y las futuras', async () => {
    await writeForecastCache('pasada', forecast('2026-12-19T13:00:00Z'));
    await writeForecastCache('en-curso', forecast('2026-12-19T15:00:00Z'));
    await writeForecastCache('futura', forecast('2026-12-20T13:00:00Z'));

    const removed = await pruneForecastCache(new Date('2026-12-19T15:30:00Z'));

    expect(removed).toBe(1);
    await expect(readForecastCache('pasada')).resolves.toBeNull();
    await expect(readForecastCache('en-curso')).resolves.not.toBeNull();
    await expect(readForecastCache('futura')).resolves.not.toBeNull();
  });
});
