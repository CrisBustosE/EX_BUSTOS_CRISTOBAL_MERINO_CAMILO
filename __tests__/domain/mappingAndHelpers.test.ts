import { eventFromRow, eventToWrite, type EventRow } from '@/domain/eventMapping';
import { geocodingResultToLocation } from '@/domain/geocoding';
import { fireAt, shouldScheduleReminder } from '@/domain/reminders';
import type { ReminderOffset } from '@/domain/types';

const row: EventRow = {
  id: 'e1',
  user_id: 'u1',
  title: 'Clase de cálculo',
  description: null,
  starts_at: '2026-12-17T12:00:00+00:00',
  ends_at: '2026-12-17T13:30:00+00:00',
  place: 'Sala 204',
  weather_location_name: 'Coquimbo, Coquimbo, Chile',
  weather_latitude: -29.95,
  weather_longitude: -71.34,
  status: 'going',
  reminder_offset_minutes: 60,
  created_at: '2026-12-10T10:00:00+00:00',
};

describe('eventFromRow', () => {
  it('mapea snake_case a camelCase y convierte los instantes en Date', () => {
    expect(eventFromRow(row)).toEqual({
      id: 'e1',
      userId: 'u1',
      title: 'Clase de cálculo',
      description: null,
      startsAt: new Date('2026-12-17T12:00:00Z'),
      endsAt: new Date('2026-12-17T13:30:00Z'),
      place: 'Sala 204',
      weatherLocation: { name: 'Coquimbo, Coquimbo, Chile', latitude: -29.95, longitude: -71.34 },
      status: 'going',
      reminderOffset: 60,
      createdAt: new Date('2026-12-10T10:00:00Z'),
    });
  });

  it('deja la ubicación en null si falta alguna columna', () => {
    expect(eventFromRow({ ...row, weather_latitude: null }).weatherLocation).toBeNull();
  });

  it('ignora un reminder_offset_minutes no permitido', () => {
    expect(eventFromRow({ ...row, reminder_offset_minutes: 30 }).reminderOffset).toBeNull();
  });

  it('lanza un error con un estado desconocido', () => {
    expect(() => eventFromRow({ ...row, status: 'maybe' })).toThrow('maybe');
  });
});

describe('eventToWrite', () => {
  it('mapea camelCase a snake_case, en ISO UTC y sin user_id', () => {
    const write = eventToWrite({
      title: 'Clase',
      description: null,
      startsAt: new Date('2026-12-17T12:00:00Z'),
      endsAt: new Date('2026-12-17T13:30:00Z'),
      place: null,
      weatherLocation: { name: 'Coquimbo', latitude: -29.95, longitude: -71.34 },
    });
    expect(write).toEqual({
      title: 'Clase',
      description: null,
      starts_at: '2026-12-17T12:00:00.000Z',
      ends_at: '2026-12-17T13:30:00.000Z',
      place: null,
      weather_location_name: 'Coquimbo',
      weather_latitude: -29.95,
      weather_longitude: -71.34,
    });
    expect(write).not.toHaveProperty('user_id');
  });

  it('sin ubicación deja las tres columnas en null', () => {
    const write = eventToWrite({
      title: 'Clase',
      description: null,
      startsAt: new Date('2026-12-17T12:00:00Z'),
      endsAt: new Date('2026-12-17T13:30:00Z'),
      place: null,
      weatherLocation: null,
    });
    expect([write.weather_location_name, write.weather_latitude, write.weather_longitude]).toEqual([
      null,
      null,
      null,
    ]);
  });
});

describe('geocodingResultToLocation', () => {
  it('une nombre, región y país', () => {
    expect(
      geocodingResultToLocation({
        name: 'Providencia',
        admin1: 'Región Metropolitana',
        country: 'Chile',
        latitude: -33.43,
        longitude: -70.61,
      }),
    ).toEqual({
      name: 'Providencia, Región Metropolitana, Chile',
      latitude: -33.43,
      longitude: -70.61,
    });
  });

  it.each([undefined, null, '', '  '])('omite la región vacía (%p)', (admin1) => {
    expect(
      geocodingResultToLocation({
        name: 'Montevideo',
        admin1,
        country: 'Uruguay',
        latitude: -34.9,
        longitude: -56.19,
      }).name,
    ).toBe('Montevideo, Uruguay');
  });
});

describe('fireAt y shouldScheduleReminder', () => {
  const startsAt = new Date('2026-12-20T13:00:00Z');

  it.each<[ReminderOffset, string]>([
    [15, '2026-12-20T12:45:00.000Z'],
    [60, '2026-12-20T12:00:00.000Z'],
    [1440, '2026-12-19T13:00:00.000Z'],
  ])('%i minutos antes', (reminderOffset, expected) => {
    expect(fireAt({ startsAt, reminderOffset })?.toISOString()).toBe(expected);
  });

  it('null sin recordatorio', () => {
    expect(fireAt({ startsAt, reminderOffset: null })).toBeNull();
  });

  it('programa si fireAt es futuro y no está cancelado', () => {
    const now = new Date('2026-12-20T11:00:00Z');
    expect(shouldScheduleReminder({ startsAt, reminderOffset: 60, status: 'going' }, now)).toBe(
      true,
    );
  });

  it('no programa si fireAt ya pasó o es exactamente ahora', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    expect(shouldScheduleReminder({ startsAt, reminderOffset: 60, status: 'going' }, now)).toBe(
      false,
    );
  });

  it('no programa un evento cancelado ni uno sin recordatorio', () => {
    const now = new Date('2026-12-19T00:00:00Z');
    expect(shouldScheduleReminder({ startsAt, reminderOffset: 60, status: 'cancelled' }, now)).toBe(
      false,
    );
    expect(shouldScheduleReminder({ startsAt, reminderOffset: null, status: 'going' }, now)).toBe(
      false,
    );
  });
});
