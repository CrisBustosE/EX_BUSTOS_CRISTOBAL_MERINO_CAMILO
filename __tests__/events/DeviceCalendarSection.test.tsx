import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { DeviceCalendarSection } from '@/components/events/DeviceCalendarSection';
import type { Event } from '@/domain/types';
import {
  exportEvent,
  getCalendarPermission,
  listWritableCalendars,
  requestCalendarPermission,
} from '@/services/deviceCalendar';
import { addCalendarLinks, readCalendarLinks } from '@/services/storage';
import { lightTheme } from '@/theme';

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
jest.mock('@/services/deviceCalendar', () => ({
  getCalendarPermission: jest.fn(),
  requestCalendarPermission: jest.fn(),
  listWritableCalendars: jest.fn(),
  exportEvent: jest.fn(),
}));

const permission = jest.mocked(getCalendarPermission);
const request = jest.mocked(requestCalendarPermission);
const calendars = jest.mocked(listWritableCalendars);
const exportMock = jest.mocked(exportEvent);

const event = {
  id: 'e1',
  title: 'Clase',
  description: null,
  place: null,
  startsAt: new Date(2026, 11, 21, 9),
  endsAt: new Date(2026, 11, 21, 10),
  status: 'pending',
} as Event;

const personal = { id: '1', title: 'Personal' };

async function renderSection() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <PaperProvider theme={lightTheme}>
        <DeviceCalendarSection event={event} />
      </PaperProvider>
    </QueryClientProvider>,
  );
  return screen.findByTestId('calendar-add').catch(() => null);
}

beforeEach(async () => {
  // No `resetAllMocks`: borraría la implementación del mock de AsyncStorage.
  [permission, request, calendars, exportMock].forEach((m) => m.mockReset());
  await AsyncStorage.clear();
});

describe('DeviceCalendarSection', () => {
  it('con permiso exporta al calendario elegido, guarda el vínculo y muestra el chip', async () => {
    permission.mockResolvedValue('granted');
    calendars.mockResolvedValue([personal, { id: '2', title: 'Trabajo' }]);
    exportMock.mockResolvedValue('77');
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    expect(await screen.findByTestId('calendar-option-1')).toBeTruthy();
    expect(screen.getByTestId('calendar-option-2')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('calendar-option-2'));

    expect(await screen.findByTestId('calendar-linked-chip')).toHaveTextContent(
      /Ya está en tu calendario$/,
    );
    expect(exportMock).toHaveBeenCalledWith('2', event);
    expect(screen.queryByTestId('calendar-add')).toBeNull();
    const [saved] = await readCalendarLinks('u1');
    expect(saved).toMatchObject({
      eventId: 'e1',
      deviceEventId: '77',
      calendarId: '2',
      origin: 'exported',
    });
  });

  it('con un solo calendario con escritura exporta sin mostrar el selector', async () => {
    permission.mockResolvedValue('granted');
    calendars.mockResolvedValue([personal]);
    exportMock.mockResolvedValue('77');
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    expect(await screen.findByTestId('calendar-linked-chip')).toBeTruthy();
    expect(exportMock).toHaveBeenCalledWith('1', event);
    expect(screen.queryByTestId('calendar-option-1')).toBeNull();
  });

  it('sin permiso previo explica primero y no abre el diálogo del sistema con "Ahora no"', async () => {
    permission.mockResolvedValue('undetermined');
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    await fireEvent.press(await screen.findByTestId('calendar-permission-not-now'));
    expect(request).not.toHaveBeenCalled();
  });

  it('"Continuar" pide el permiso y, si lo conceden, ofrece los calendarios', async () => {
    permission.mockResolvedValue('undetermined');
    request.mockResolvedValue('granted');
    calendars.mockResolvedValue([personal, { id: '2', title: 'Trabajo' }]);
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    await fireEvent.press(await screen.findByTestId('calendar-permission-continue'));
    expect(await screen.findByTestId('calendar-option-1')).toBeTruthy();
  });

  it('si el sistema ya no pregunta, avisa con acceso a Ajustes sin pedir el permiso', async () => {
    permission.mockResolvedValue('blocked');
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    expect(await screen.findByText(/Sin acceso a tu calendario/)).toBeTruthy();
    expect(request).not.toHaveBeenCalled();
  });

  it('sin calendarios con escritura muestra el aviso de añadir una cuenta', async () => {
    permission.mockResolvedValue('granted');
    calendars.mockResolvedValue([]);
    await renderSection();

    await fireEvent.press(await screen.findByTestId('calendar-add'));
    expect(await screen.findByText(/No hay calendarios disponibles/)).toBeTruthy();
    expect(exportMock).not.toHaveBeenCalled();
  });

  it('un evento importado muestra "Ya importado" y no ofrece exportar', async () => {
    await addCalendarLinks('u1', [
      {
        eventId: 'e1',
        deviceEventId: '5:2026-12-21T12:00:00.000Z',
        calendarId: '1',
        origin: 'imported',
        linkedAt: new Date(),
      },
    ]);
    await renderSection();

    expect(await screen.findByTestId('calendar-linked-chip')).toHaveTextContent(/Ya importado$/);
    expect(screen.queryByTestId('calendar-add')).toBeNull();
  });
});
