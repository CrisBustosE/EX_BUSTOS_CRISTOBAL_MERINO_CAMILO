import { allowedStatuses, hasStarted, needsAttendanceAnswer } from '@/domain/eventStatus';
import type { EventStatus } from '@/domain/types';

const startsAt = new Date('2026-12-20T13:00:00Z');
const before = new Date('2026-12-20T12:59:59.999Z');
const after = new Date('2026-12-20T15:00:00Z');

describe('hasStarted', () => {
  it('es falso antes del inicio', () => {
    expect(hasStarted({ startsAt }, before)).toBe(false);
  });

  it('es verdadero exactamente en startsAt', () => {
    expect(hasStarted({ startsAt }, new Date(startsAt.getTime()))).toBe(true);
  });
});

describe('allowedStatuses', () => {
  it('antes del inicio permite pending, going y cancelled', () => {
    expect(allowedStatuses({ startsAt }, before)).toEqual(['pending', 'going', 'cancelled']);
  });

  it('exactamente en startsAt permite attended, missed y cancelled', () => {
    expect(allowedStatuses({ startsAt }, new Date(startsAt.getTime()))).toEqual([
      'attended',
      'missed',
      'cancelled',
    ]);
  });

  it('después del inicio permite attended, missed y cancelled', () => {
    expect(allowedStatuses({ startsAt }, after)).toEqual(['attended', 'missed', 'cancelled']);
  });
});

describe('needsAttendanceAnswer', () => {
  it.each<[EventStatus, boolean]>([
    ['pending', true],
    ['going', true],
    ['attended', false],
    ['missed', false],
    ['cancelled', false],
  ])('desde el inicio, con estado %s → %s', (status, expected) => {
    expect(needsAttendanceAnswer({ startsAt, status }, new Date(startsAt.getTime()))).toBe(
      expected,
    );
  });

  it('antes del inicio nunca pregunta, aunque esté en going', () => {
    expect(needsAttendanceAnswer({ startsAt, status: 'going' }, before)).toBe(false);
  });
});
