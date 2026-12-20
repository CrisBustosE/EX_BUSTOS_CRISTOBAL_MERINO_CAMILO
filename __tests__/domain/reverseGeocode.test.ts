import { reverseGeocodedToLocation } from '@/domain/geocoding';

const coords = { latitude: -29.9533, longitude: -71.3436 };

describe('reverseGeocodedToLocation', () => {
  it('une comuna o ciudad, región y país', () => {
    expect(
      reverseGeocodedToLocation({ city: 'Coquimbo', region: 'Coquimbo', country: 'Chile' }, coords),
    ).toEqual({ name: 'Coquimbo, Chile', ...coords });
  });

  it('no repite partes iguales seguidas, pero conserva el resto', () => {
    expect(
      reverseGeocodedToLocation(
        { city: 'Providencia', region: 'Región Metropolitana', country: 'Chile' },
        coords,
      ).name,
    ).toBe('Providencia, Región Metropolitana, Chile');
  });

  it('sin ciudad usa la subregión o el distrito', () => {
    expect(
      reverseGeocodedToLocation({ city: ' ', subregion: 'Elqui', country: 'Chile' }, coords).name,
    ).toBe('Elqui, Chile');
    expect(reverseGeocodedToLocation({ district: 'Centro', country: 'Chile' }, coords).name).toBe(
      'Centro, Chile',
    );
  });

  it('sin dirección usa las coordenadas, porque el nombre no puede quedar vacío', () => {
    expect(reverseGeocodedToLocation(null, coords)).toEqual({ name: '-29.95, -71.34', ...coords });
    expect(reverseGeocodedToLocation({ city: '', country: null }, coords).name).toBe(
      '-29.95, -71.34',
    );
  });
});
