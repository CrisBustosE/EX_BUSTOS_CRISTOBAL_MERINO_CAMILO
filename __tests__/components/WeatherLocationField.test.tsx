import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { WeatherLocationField } from '@/components/weather/WeatherLocationField';
import { strings } from '@/constants/strings';
import type { WeatherLocation } from '@/domain/types';
import {
  DeviceLocationError,
  getCurrentLocation,
  getLocationPermission,
  requestLocationPermission,
} from '@/services/deviceLocation';
import { lightTheme } from '@/theme';

jest.mock('@/services/deviceLocation', () => {
  const actual = jest.requireActual('@/services/deviceLocation');
  return {
    DeviceLocationError: actual.DeviceLocationError,
    getLocationPermission: jest.fn(),
    requestLocationPermission: jest.fn(),
    getCurrentLocation: jest.fn(),
  };
});
jest.mock('@/services/openMeteo', () => ({ searchPlaces: jest.fn() }));

const getPermission = jest.mocked(getLocationPermission);
const requestPermission = jest.mocked(requestLocationPermission);
const getLocation = jest.mocked(getCurrentLocation);
const texts = strings.weatherLocationField;

const coquimbo: WeatherLocation = {
  name: 'Coquimbo, Chile',
  latitude: -29.95,
  longitude: -71.34,
};

async function renderField(value: WeatherLocation | null = null) {
  const onChange = jest.fn();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <PaperProvider theme={lightTheme}>
        <WeatherLocationField value={value} onChange={onChange} />
      </PaperProvider>
    </QueryClientProvider>,
  );
  return onChange;
}

beforeEach(() => {
  jest.clearAllMocks();
  getLocation.mockResolvedValue(coquimbo);
});

describe('WeatherLocationField · Usar mi ubicación actual', () => {
  it('con el permiso concedido, obtiene la ubicación sin mostrar el Dialog', async () => {
    getPermission.mockResolvedValue('granted');
    const onChange = await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(coquimbo));
    expect(screen.queryByText(strings.locationPermission.title)).toBeNull();
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it('sin el permiso, explica con un Dialog antes del diálogo del sistema', async () => {
    getPermission.mockResolvedValue('undetermined');
    requestPermission.mockResolvedValue('granted');
    const onChange = await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));
    await waitFor(() => expect(screen.getByText(strings.locationPermission.body)).toBeTruthy());
    expect(requestPermission).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('location-permission-continue'));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(coquimbo));
    expect(requestPermission).toHaveBeenCalledTimes(1);
  });

  it('"Ahora no" cierra el Dialog sin pedir el permiso', async () => {
    getPermission.mockResolvedValue('denied');
    const onChange = await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));
    await waitFor(() => expect(screen.getByTestId('location-permission-not-now')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('location-permission-not-now'));

    await waitFor(() => expect(screen.queryByText(strings.locationPermission.body)).toBeNull());
    expect(requestPermission).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('si se niega en el diálogo del sistema, avisa con la acción Ajustes', async () => {
    getPermission.mockResolvedValue('undetermined');
    requestPermission.mockResolvedValue('denied');
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    const onChange = await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));
    await waitFor(() => expect(screen.getByTestId('location-permission-continue')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('location-permission-continue'));

    await waitFor(() => expect(screen.getByText(texts.denied)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('location-snackbar-settings'));
    expect(openSettings).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('con el permiso bloqueado, avisa directo sin Dialog ni diálogo del sistema', async () => {
    getPermission.mockResolvedValue('blocked');
    await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));

    await waitFor(() => expect(screen.getByText(texts.denied)).toBeTruthy());
    expect(screen.queryByText(strings.locationPermission.body)).toBeNull();
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it('con la ubicación del dispositivo apagada, pide activarla', async () => {
    getPermission.mockResolvedValue('granted');
    getLocation.mockRejectedValue(new DeviceLocationError('services_disabled'));
    await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));

    await waitFor(() => expect(screen.getByText(texts.servicesDisabled)).toBeTruthy());
  });

  it('si el GPS falla, avisa sin romper el formulario', async () => {
    getPermission.mockResolvedValue('granted');
    getLocation.mockRejectedValue(new DeviceLocationError('timeout'));
    await renderField();

    await fireEvent.press(screen.getByTestId('location-use-current'));

    await waitFor(() => expect(screen.getByText(texts.unavailable)).toBeTruthy());
    expect(screen.getByTestId('location-search-open')).toBeTruthy();
  });
});

describe('WeatherLocationField · chip y búsqueda', () => {
  it('muestra el chip con la ubicación y la quita con ✕', async () => {
    const onChange = await renderField(coquimbo);

    expect(screen.getByText('Coquimbo, Chile')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(texts.remove));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('sin ubicación no muestra el chip', async () => {
    await renderField();
    expect(screen.queryByTestId('location-chip')).toBeNull();
  });

  it('"Buscar comuna o ciudad" abre la búsqueda, y Atrás la cierra', async () => {
    await renderField();

    await fireEvent.press(screen.getByTestId('location-search-open'));
    expect(screen.getByTestId('location-search-input')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('location-search-back'));
    expect(screen.queryByTestId('location-search-input')).toBeNull();
  });
});
