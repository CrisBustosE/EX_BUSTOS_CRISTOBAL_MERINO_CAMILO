import { dayAnnouncement, defaultStart, eventCardLabel } from '@/domain/dateFormat';
import { groupEventsByDay } from '@/domain/eventGrouping';
import type { EventSummary } from '@/domain/types';

const base: EventSummary = {
  id: 'a',
  title: 'Fútbol',
  startsAt: new Date(2026, 11, 17, 18, 30),
  endsAt: new Date(2026, 11, 17, 20, 0),
  place: null,
  status: 'going',
};

describe('eventCardLabel', () => {
  test('omits the place when there is none', () => {
    expect(eventCardLabel(base)).toBe('Fútbol, 18:30 a 20:00, estado Asistiré');
  });

  test('all-day events say so instead of hours', () => {
    const allDay = { ...base, startsAt: new Date(2026, 11, 17), endsAt: new Date(2026, 11, 18) };
    expect(eventCardLabel(allDay)).toBe('Fútbol, todo el día, estado Asistiré');
  });
});

describe('dayAnnouncement', () => {
  test.each([
    [0, '17 de diciembre'],
    [1, '17 de diciembre, 1 evento'],
    [2, '17 de diciembre, 2 eventos'],
  ])('%i events', (count, expected) => {
    expect(dayAnnouncement(new Date(2026, 11, 17), count)).toBe(expected);
  });
});

describe('groupEventsByDay', () => {
  test('sorts by start and keeps a multi-day event only on its start day', () => {
    const late = { ...base, id: 'late' };
    const early = { ...base, id: 'early', startsAt: new Date(2026, 11, 17, 8, 0) };
    const multi = {
      ...base,
      id: 'multi',
      startsAt: new Date(2026, 11, 18, 9, 0),
      endsAt: new Date(2026, 11, 20, 9, 0),
    };
    const groups = groupEventsByDay([late, multi, early]);

    expect(groups.get('2026-12-17')?.map((e) => e.id)).toEqual(['early', 'late']);
    expect(groups.get('2026-12-18')?.map((e) => e.id)).toEqual(['multi']);
    expect(groups.has('2026-12-19')).toBe(false);
  });
});

describe('defaultStart', () => {
  test('is 09:00 on another day', () => {
    expect(defaultStart(new Date(2026, 11, 20), new Date(2026, 11, 17, 15))).toEqual(
      new Date(2026, 11, 20, 9),
    );
  });

  test('is the next hour when today and 09:00 already passed', () => {
    expect(defaultStart(new Date(2026, 11, 17), new Date(2026, 11, 17, 15, 20))).toEqual(
      new Date(2026, 11, 17, 16),
    );
  });

  test('is 09:00 today when it has not happened yet', () => {
    expect(defaultStart(new Date(2026, 11, 17), new Date(2026, 11, 17, 7))).toEqual(
      new Date(2026, 11, 17, 9),
    );
  });
});
