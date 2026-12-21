import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import ImportScreen from '../../app/(app)/import';
import { addCalendarLinks, readCalendarLinks } from '@/services/storage';
import { createEvents } from '@/services/events';
import {
  getCalendarPermission,
  listDeviceEvents,
  requestCalendarPermission,
  type DeviceEvent,
} from '@/services/deviceCalendar';
import { lightTheme } from '@/theme';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: { open: jest.fn() },
}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// Los íconos intentan cargar su fuente de forma asíncrona, y en Jest no hay registro de assets.
jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  loadAsync: jest.fn().mockResolvedValue(undefined),
  isLoaded: jest.fn().mockReturnValue(true),
}));
jest.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({ session: { user: { id: 'u1' } }, loading: false }),
}));
jest.mock('@/services/events', () => ({
  createEvents: jest.fn(),
  OfflineError: class OfflineError extends Error {},
}));
jest.mock('@/services/deviceCalendar', () => ({
  getCalendarPermission: jest.fn(),
  requestCalendarPermission: jest.fn(),
  listDeviceEvents: jest.fn(),
}));

const permission = jest.mocked(getCalendarPermission);
const request = jest.mocked(requestCalendarPermission);
const list = jest.mocked(listDeviceEvents);
const create = jest.mocked(createEvents);

const device = (id: string, title: string, day: number, hour: number): DeviceEvent => ({
  deviceEventId: id,
  calendarId: '1',
  calendarTitle: 'Personal',
  title,
  description: null,
  place: null,
  startsAt: new Date(2026, 11, day, hour),
  endsAt: new Date(2026, 11, day, hour + 1),
});
const simple = device('1:a', 'Clase', 21, 9);
const second = device('2:b', 'Reunión', 21, 15);
const nextDay = device('3:c', 'Dentista', 22, 11);

async function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <PaperProvider theme={lightTheme}>
        <ImportScreen />
      </PaperProvider>
    </QueryClientProvider>,
  );
}

beforeEach(async () => {
  // No `resetAllMocks`: borraría la implementación del mock de AsyncStorage.
  [permission, request, list, create, mockBack].forEach((m) => m.mockReset());
  permission.mockResolvedValue('granted');
  list.mockResolvedValue([simple, second, nextDay]);
  await AsyncStorage.clear();
});

describe('ImportScreen', () => {
  it('importa solo lo marcado, crea los eventos y guarda un vínculo imported por cada uno', async () => {
    create.mockResolvedValue(['e-clase', 'e-dentista']);
    await renderScreen();

    expect(await screen.findByText('Lunes 21 de diciembre')).toBeTruthy();
    expect(screen.getByText('Martes 22 de diciembre')).toBeTruthy();
    expect(screen.getByTestId('import-submit')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('import-row-1:a'));
    await fireEvent.press(screen.getByTestId('import-row-3:c'));
    expect(screen.getByText('Importar 2 eventos')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('import-submit'));

    expect(await screen.findAllByText('Ya importado')).toHaveLength(2);
    expect(create.mock.calls[0][0].map((i) => i.title)).toEqual(['Clase', 'Dentista']);
    const links = await readCalendarLinks('u1');
    expect(links.map((l) => [l.eventId, l.deviceEventId, l.origin])).toEqual([
      ['e-clase', '1:a', 'imported'],
      ['e-dentista', '3:c', 'imported'],
    ]);
  });

  it('los eventos ya vinculados salen deshabilitados y no se pueden marcar', async () => {
    await addCalendarLinks('u1', [
      {
        eventId: 'e1',
        deviceEventId: '1:a',
        calendarId: '1',
        origin: 'imported',
        linkedAt: new Date(),
      },
    ]);
    await renderScreen();

    expect(await screen.findByText('Ya importado')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('import-row-1:a'));
    expect(screen.getByTestId('import-submit')).toBeDisabled();
  });

  it('un evento que la app exportó al calendario no se ofrece para importar de nuevo', async () => {
    await addCalendarLinks('u1', [
      {
        eventId: 'e1',
        deviceEventId: '1',
        calendarId: '1',
        origin: 'exported',
        linkedAt: new Date(),
      },
    ]);
    await renderScreen();

    expect(await screen.findByText('Ya está en tu calendario')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('import-row-1:a'));
    expect(screen.getByTestId('import-submit')).toBeDisabled();
  });

  it('si la base de datos falla no se guarda ningún vínculo', async () => {
    create.mockRejectedValue(new Error('falló'));
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('import-row-1:a'));
    await fireEvent.press(screen.getByTestId('import-submit'));
    expect(await screen.findByTestId('import-submit')).toBeTruthy();
    expect(await readCalendarLinks('u1')).toEqual([]);
  });

  it('sin eventos en el rango muestra el estado vacío', async () => {
    list.mockResolvedValue([]);
    await renderScreen();
    expect(await screen.findByTestId('import-empty')).toBeTruthy();
  });

  it('sin permiso explica primero; "Ahora no" vuelve atrás sin pedirlo', async () => {
    permission.mockResolvedValue('undetermined');
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('import-permission-not-now'));
    expect(mockBack).toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(list).not.toHaveBeenCalled();
  });

  it('"Continuar" pide el permiso y, si lo conceden, carga los eventos', async () => {
    permission.mockResolvedValue('undetermined');
    request.mockResolvedValue('granted');
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('import-permission-continue'));
    expect(await screen.findByText('Lunes 21 de diciembre')).toBeTruthy();
  });
});
