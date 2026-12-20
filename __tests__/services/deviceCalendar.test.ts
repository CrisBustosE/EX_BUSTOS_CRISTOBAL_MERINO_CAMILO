import * as Calendar from 'expo-calendar/legacy';

import type { Event } from '@/domain/types';
import {
  DeviceEventMissingError,
  deleteExportedEvent,
  exportEvent,
  getCalendarPermission,
  listDeviceEvents,
  listWritableCalendars,
  requestCalendarPermission,
  updateExportedEvent,
} from '@/services/deviceCalendar';

jest.mock('expo-calendar/legacy', () => ({
  getCalendarPermissionsAsync: jest.fn(),
  requestCalendarPermissionsAsync: jest.fn(),
  getCalendarsAsync: jest.fn(),
  getEventsAsync: jest.fn(),
  getEventAsync: jest.fn(),
  createEventAsync: jest.fn(),
  updateEventAsync: jest.fn(),
  deleteEventAsync: jest.fn(),
}));

const cal = jest.mocked(Calendar);

const timed = {
  title: 'Clase',
  description: 'Repasar',
  place: 'Sala 204',
  startsAt: new Date(2026, 11, 21, 9, 0),
  endsAt: new Date(2026, 11, 21, 10, 30),
  status: 'pending',
} satisfies Pick<Event, 'title' | 'description' | 'place' | 'startsAt' | 'endsAt' | 'status'>;

const notFound = Object.assign(new Error('no existe'), { code: 'E_EVENT_NOT_FOUND' });

beforeEach(() => jest.resetAllMocks());

describe('permisos', () => {
  const response = (status: string, granted: boolean, canAskAgain: boolean) =>
    ({ status, granted, canAskAgain, expires: 'never' }) as Calendar.PermissionResponse;

  it('distingue concedido, sin preguntar, denegado y bloqueado', async () => {
    cal.getCalendarPermissionsAsync.mockResolvedValueOnce(response('granted', true, true));
    expect(await getCalendarPermission()).toBe('granted');
    cal.getCalendarPermissionsAsync.mockResolvedValueOnce(response('undetermined', false, true));
    expect(await getCalendarPermission()).toBe('undetermined');
    cal.requestCalendarPermissionsAsync.mockResolvedValueOnce(response('denied', false, true));
    expect(await requestCalendarPermission()).toBe('denied');
    cal.requestCalendarPermissionsAsync.mockResolvedValueOnce(response('denied', false, false));
    expect(await requestCalendarPermission()).toBe('blocked');
  });
});

describe('listWritableCalendars', () => {
  it('omite los calendarios de solo lectura', async () => {
    cal.getCalendarsAsync.mockResolvedValue([
      { id: '1', title: 'Personal', color: '#f00', allowsModifications: true },
      { id: '2', title: 'Feriados', color: '#0f0', allowsModifications: false },
    ] as Calendar.Calendar[]);
    expect(await listWritableCalendars()).toEqual([{ id: '1', title: 'Personal', color: '#f00' }]);
  });

  it('sin calendarios con escritura devuelve una lista vacía', async () => {
    cal.getCalendarsAsync.mockResolvedValue([
      { id: '2', title: 'Feriados', allowsModifications: false },
    ] as Calendar.Calendar[]);
    expect(await listWritableCalendars()).toEqual([]);
  });
});

describe('exportEvent', () => {
  it('exporta un evento con hora tal cual', async () => {
    cal.createEventAsync.mockResolvedValue('77');
    expect(await exportEvent('1', timed)).toBe('77');
    expect(cal.createEventAsync).toHaveBeenCalledWith('1', {
      title: 'Clase',
      notes: 'Repasar',
      location: 'Sala 204',
      allDay: false,
      startDate: timed.startsAt,
      endDate: timed.endsAt,
    });
  });

  it('un día completo se guarda allDay a medianoche UTC', async () => {
    cal.createEventAsync.mockResolvedValue('78');
    await exportEvent('1', {
      ...timed,
      description: null,
      place: null,
      startsAt: new Date(2026, 11, 22, 0, 0),
      endsAt: new Date(2026, 11, 23, 0, 0),
    });
    expect(cal.createEventAsync).toHaveBeenCalledWith(
      '1',
      expect.objectContaining({
        allDay: true,
        timeZone: 'UTC',
        startDate: new Date('2026-12-22T00:00:00Z'),
        endDate: new Date('2026-12-23T00:00:00Z'),
      }),
    );
  });
});

describe('updateExportedEvent y deleteExportedEvent', () => {
  it('cancelled agrega el prefijo "Cancelado: " al título', async () => {
    cal.getEventAsync.mockResolvedValue({} as Calendar.Event);
    await updateExportedEvent('77', { ...timed, status: 'cancelled' });
    expect(cal.updateEventAsync).toHaveBeenCalledWith(
      '77',
      expect.objectContaining({ title: 'Cancelado: Clase' }),
    );
  });

  it('si el evento ya no existe lanza DeviceEventMissingError y no escribe', async () => {
    cal.getEventAsync.mockRejectedValue(notFound);
    await expect(updateExportedEvent('77', timed)).rejects.toBeInstanceOf(DeviceEventMissingError);
    await expect(deleteExportedEvent('77')).rejects.toBeInstanceOf(DeviceEventMissingError);
    expect(cal.updateEventAsync).not.toHaveBeenCalled();
    expect(cal.deleteEventAsync).not.toHaveBeenCalled();
  });

  it('otros errores del proveedor no se confunden con un evento borrado', async () => {
    cal.getEventAsync.mockRejectedValue(new Error('E_MISSING_PERMISSIONS'));
    await expect(deleteExportedEvent('77')).rejects.not.toBeInstanceOf(DeviceEventMissingError);
  });

  it('borra el evento existente', async () => {
    cal.getEventAsync.mockResolvedValue({} as Calendar.Event);
    await deleteExportedEvent('77');
    expect(cal.deleteEventAsync).toHaveBeenCalledWith('77');
  });
});

describe('listDeviceEvents', () => {
  const from = new Date(2026, 11, 20);
  const to = new Date(2027, 0, 19);
  const base = { calendarId: '1', title: 'x', notes: '', location: '' };

  it('sin calendarios no consulta eventos', async () => {
    cal.getCalendarsAsync.mockResolvedValue([]);
    expect(await listDeviceEvents(from, to)).toEqual([]);
    expect(cal.getEventsAsync).not.toHaveBeenCalled();
  });

  it('cada repetición lleva su propio deviceEventId y van ordenadas por inicio', async () => {
    cal.getCalendarsAsync.mockResolvedValue([{ id: '1' }] as Calendar.Calendar[]);
    cal.getEventsAsync.mockResolvedValue([
      {
        ...base,
        id: '3',
        title: 'Rec',
        startDate: '2026-12-22T15:00:00.000Z',
        endDate: '2026-12-22T16:00:00.000Z',
        allDay: false,
      },
      {
        ...base,
        id: '3',
        title: 'Rec',
        startDate: '2026-12-21T15:00:00.000Z',
        endDate: '2026-12-21T16:00:00.000Z',
        allDay: false,
      },
    ] as Calendar.Event[]);
    const events = await listDeviceEvents(from, to);
    expect(events.map((e) => e.deviceEventId)).toEqual([
      '3:2026-12-21T15:00:00.000Z',
      '3:2026-12-22T15:00:00.000Z',
    ]);
    expect(cal.getEventsAsync).toHaveBeenCalledWith(['1'], from, to);
  });

  it('un día completo pasa a 00:00 local hasta las 00:00 del día siguiente', async () => {
    cal.getCalendarsAsync.mockResolvedValue([{ id: '1' }] as Calendar.Calendar[]);
    cal.getEventsAsync.mockResolvedValue([
      {
        ...base,
        id: '2',
        startDate: '2026-12-22T00:00:00.000Z',
        endDate: '2026-12-23T00:00:00.000Z',
        allDay: true,
      },
      // Sin término posterior al inicio: igualmente dura un día.
      {
        ...base,
        id: '5',
        startDate: '2026-12-24T00:00:00.000Z',
        endDate: '2026-12-24T00:00:00.000Z',
        allDay: true,
      },
    ] as Calendar.Event[]);
    const [a, b] = await listDeviceEvents(from, to);
    expect(a.startsAt).toEqual(new Date(2026, 11, 22));
    expect(a.endsAt).toEqual(new Date(2026, 11, 23));
    expect(b.endsAt).toEqual(new Date(2026, 11, 25));
  });

  it('descripción y lugar vacíos pasan a null', async () => {
    cal.getCalendarsAsync.mockResolvedValue([{ id: '1' }] as Calendar.Calendar[]);
    cal.getEventsAsync.mockResolvedValue([
      {
        ...base,
        id: '1',
        startDate: '2026-12-21T13:00:00.000Z',
        endDate: '2026-12-21T14:00:00.000Z',
        allDay: false,
      },
    ] as Calendar.Event[]);
    const [event] = await listDeviceEvents(from, to);
    expect(event.description).toBeNull();
    expect(event.place).toBeNull();
  });
});
