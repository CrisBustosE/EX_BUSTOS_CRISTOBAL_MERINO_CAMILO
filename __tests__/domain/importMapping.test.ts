import { deviceEventToInput, findCoveringLink } from '@/domain/importMapping';
import type { CalendarLink } from '@/domain/types';
import type { DeviceEvent } from '@/services/deviceCalendar';

const base: DeviceEvent = {
  deviceEventId: '3:2026-12-21T12:00:00.000Z',
  calendarId: '1',
  calendarTitle: 'Personal',
  title: 'Clase',
  description: null,
  place: null,
  startsAt: new Date(2026, 11, 21, 9),
  endsAt: new Date(2026, 11, 21, 10),
};

describe('deviceEventToInput', () => {
  it('copia título, descripción, lugar, inicio y término, sin ubicación de clima', () => {
    const input = deviceEventToInput({ ...base, description: 'Repasar', place: 'Sala 204' });
    expect(input).toEqual({
      title: 'Clase',
      description: 'Repasar',
      place: 'Sala 204',
      startsAt: base.startsAt,
      endsAt: base.endsAt,
      weatherLocation: null,
    });
  });

  it('un título vacío o de espacios pasa a "Sin título" (la base exige 1 a 100 caracteres)', () => {
    expect(deviceEventToInput({ ...base, title: '   ' }).title).toBe('Sin título');
  });

  it('recorta los textos que superan el máximo de la base de datos', () => {
    const input = deviceEventToInput({
      ...base,
      title: 'a'.repeat(150),
      description: 'b'.repeat(1500),
      place: 'c'.repeat(300),
    });
    expect(input.title).toHaveLength(100);
    expect(input.description).toHaveLength(1000);
    expect(input.place).toHaveLength(200);
  });

  it('un término que no es posterior al inicio se corrige a inicio + 1 h', () => {
    const input = deviceEventToInput({ ...base, endsAt: base.startsAt });
    expect(input.endsAt).toEqual(new Date(2026, 11, 21, 10));
  });
});

describe('findCoveringLink', () => {
  const link = (origin: CalendarLink['origin'], deviceEventId: string): CalendarLink => ({
    eventId: 'e1',
    deviceEventId,
    calendarId: '1',
    origin,
    linkedAt: new Date(),
  });

  it('un vínculo importado cubre solo esa repetición', () => {
    const links = [link('imported', '3:2026-12-21T12:00:00.000Z')];
    expect(findCoveringLink(links, '3:2026-12-21T12:00:00.000Z')).toBe(links[0]);
    expect(findCoveringLink(links, '3:2026-12-22T12:00:00.000Z')).toBeUndefined();
  });

  it('un vínculo exportado cubre el evento que la app creó en el calendario', () => {
    const links = [link('exported', '8')];
    expect(findCoveringLink(links, '8:2026-12-21T12:00:00.000Z')).toBe(links[0]);
    expect(findCoveringLink(links, '80:2026-12-21T12:00:00.000Z')).toBeUndefined();
  });
});
