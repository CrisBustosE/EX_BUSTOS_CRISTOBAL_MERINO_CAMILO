import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { EventForm } from '@/components/events/EventForm';
import { strings } from '@/constants/strings';
import type { EventFormValues } from '@/domain/eventSchema';
import { getCurrentLocation, getLocationPermission } from '@/services/deviceLocation';
import { lightTheme } from '@/theme';

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn() }),
  usePreventRemove: () => jest.fn(),
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: { open: jest.fn() },
}));
jest.mock('@/services/events', () => ({
  OfflineError: class OfflineError extends Error {},
}));
jest.mock('@/services/openMeteo', () => ({ searchPlaces: jest.fn() }));
jest.mock('@/services/deviceLocation', () => ({
  DeviceLocationError: class DeviceLocationError extends Error {},
  getLocationPermission: jest.fn(),
  requestLocationPermission: jest.fn(),
  getCurrentLocation: jest.fn(),
}));

const coquimbo = { name: 'Coquimbo, Chile', latitude: -29.95, longitude: -71.34 };

const base: EventFormValues = {
  title: 'Clase',
  description: '',
  startsAt: new Date(2026, 11, 17, 9, 0),
  endsAt: new Date(2026, 11, 17, 10, 0),
  place: '',
  weatherLocation: null,
};

async function renderForm(values: Partial<EventFormValues> = {}) {
  const onSubmit = jest.fn().mockResolvedValue(undefined);
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <PaperProvider theme={lightTheme}>
        <EventForm
          heading="Editar evento"
          initialValues={{ ...base, ...values }}
          onSubmit={onSubmit}
        />
      </PaperProvider>
    </QueryClientProvider>,
  );
  return onSubmit;
}

describe('EventForm · ubicación para el clima', () => {
  it('guarda la ubicación obtenida con "Usar mi ubicación actual"', async () => {
    jest.mocked(getLocationPermission).mockResolvedValue('granted');
    jest.mocked(getCurrentLocation).mockResolvedValue(coquimbo);
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('location-use-current'));
    await waitFor(() => expect(screen.getByText('Coquimbo, Chile')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('event-save'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0].weatherLocation).toEqual(coquimbo);
  });

  it('al editar conserva la ubicación, y quitarla guarda null', async () => {
    const onSubmit = await renderForm({ weatherLocation: coquimbo });

    expect(screen.getByText('Coquimbo, Chile')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(strings.weatherLocationField.remove));
    await fireEvent.press(screen.getByTestId('event-save'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0].weatherLocation).toBeNull();
  });
});
