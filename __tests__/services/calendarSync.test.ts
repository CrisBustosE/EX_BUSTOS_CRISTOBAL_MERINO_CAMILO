import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarLink, Event } from '@/domain/types';
import { syncExportedEvent, unlinkDeletedEvent } from '@/services/calendarSync';
import {
  DeviceEventMissingError,
  deleteExportedEvent,
  updateExportedEvent,
} from '@/services/deviceCalendar';
import { getEvent } from '@/services/events';
import { addCalendarLinks, readCalendarLinks } from '@/services/storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/services/deviceCalendar', () => ({
  ...jest.requireActual('@/services/deviceCalendar'),
  updateExportedEvent: jest.fn(),
  deleteExportedEvent: jest.fn(),
}));
jest.mock('@/services/events', () => ({ getEvent: jest.fn() }));

const update = jest.mocked(updateExportedEvent);
const remove = jest.mocked(deleteExportedEvent);
const getEventMock = jest.mocked(getEvent);

const event = { id: 'e1', title: 'Clase', status: 'cancelled' } as Event;
const link = (origin: CalendarLink['origin']): CalendarLink => ({
  eventId: 'e1',
  deviceEventId: 'd1',
  calendarId: '1',
  origin,
  linkedAt: new Date('2026-12-20T10:00:00Z'),
});

beforeEach(async () => {
  [update, remove, getEventMock].forEach((m) => m.mockReset());
  getEventMock.mockResolvedValue(event);
  await AsyncStorage.clear();
});

describe('syncExportedEvent', () => {
  it('sin vínculo no toca el calendario', async () => {
    expect(await syncExportedEvent('u1', 'e1')).toBe('none');
    expect(update).not.toHaveBeenCalled();
  });

  it('actualiza el evento exportado con los datos actuales (incluido cancelled)', async () => {
    await addCalendarLinks('u1', [link('exported')]);
    expect(await syncExportedEvent('u1', 'e1')).toBe('synced');
    expect(update).toHaveBeenCalledWith('d1', event);
  });

  it('un vínculo importado nunca se modifica en el calendario', async () => {
    await addCalendarLinks('u1', [link('imported')]);
    expect(await syncExportedEvent('u1', 'e1')).toBe('none');
    expect(update).not.toHaveBeenCalled();
  });

  it('si el evento ya no existe en el dispositivo quita el vínculo y lo informa', async () => {
    await addCalendarLinks('u1', [link('exported')]);
    update.mockRejectedValue(new DeviceEventMissingError('d1'));
    expect(await syncExportedEvent('u1', 'e1')).toBe('missing');
    expect(await readCalendarLinks('u1')).toEqual([]);
  });

  it('otro fallo del calendario conserva el vínculo y devuelve failed', async () => {
    await addCalendarLinks('u1', [link('exported')]);
    update.mockRejectedValue(new Error('E_MISSING_PERMISSIONS'));
    expect(await syncExportedEvent('u1', 'e1')).toBe('failed');
    expect(await readCalendarLinks('u1')).toHaveLength(1);
  });
});

describe('unlinkDeletedEvent', () => {
  it('exportado: borra el evento del dispositivo y el vínculo', async () => {
    await addCalendarLinks('u1', [link('exported')]);
    expect(await unlinkDeletedEvent('u1', 'e1')).toBe('synced');
    expect(remove).toHaveBeenCalledWith('d1');
    expect(await readCalendarLinks('u1')).toEqual([]);
  });

  it('importado: solo quita el vínculo y conserva el evento del usuario', async () => {
    await addCalendarLinks('u1', [link('imported')]);
    expect(await unlinkDeletedEvent('u1', 'e1')).toBe('synced');
    expect(remove).not.toHaveBeenCalled();
    expect(await readCalendarLinks('u1')).toEqual([]);
  });

  it('si el calendario falla igual quita el vínculo, porque el evento de la app ya no existe', async () => {
    await addCalendarLinks('u1', [link('exported')]);
    remove.mockRejectedValue(new Error('E_MISSING_PERMISSIONS'));
    expect(await unlinkDeletedEvent('u1', 'e1')).toBe('failed');
    expect(await readCalendarLinks('u1')).toEqual([]);
  });

  it('sin vínculo no hace nada', async () => {
    expect(await unlinkDeletedEvent('u1', 'e1')).toBe('none');
    expect(remove).not.toHaveBeenCalled();
  });
});
