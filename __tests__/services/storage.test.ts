import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarLink } from '@/domain/types';
import {
  addCalendarLinks,
  calendarLinksKey,
  readCalendarLinks,
  removeCalendarLink,
} from '@/services/storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const link = (eventId: string, deviceEventId: string, over: Partial<CalendarLink> = {}) => ({
  eventId,
  deviceEventId,
  calendarId: '1',
  origin: 'exported' as const,
  linkedAt: new Date('2026-12-20T10:00:00Z'),
  ...over,
});

beforeEach(() => AsyncStorage.clear());

describe('calendarLinks', () => {
  it('guarda y lee los vínculos con linkedAt como Date', async () => {
    await addCalendarLinks('u1', [link('e1', 'd1')]);
    expect(await readCalendarLinks('u1')).toEqual([link('e1', 'd1')]);
  });

  it('separa los vínculos por usuario', async () => {
    await addCalendarLinks('u1', [link('e1', 'd1')]);
    expect(await readCalendarLinks('u2')).toEqual([]);
  });

  it('un vínculo nuevo reemplaza al que repite eventId o deviceEventId', async () => {
    await addCalendarLinks('u1', [link('e1', 'd1'), link('e2', 'd2')]);
    await addCalendarLinks('u1', [link('e1', 'd9'), link('e3', 'd2')]);
    const ids = (await readCalendarLinks('u1')).map((l) => [l.eventId, l.deviceEventId]);
    expect(ids).toEqual([
      ['e1', 'd9'],
      ['e3', 'd2'],
    ]);
  });

  it('removeCalendarLink quita solo el vínculo del evento', async () => {
    await addCalendarLinks('u1', [link('e1', 'd1'), link('e2', 'd2')]);
    await removeCalendarLink('u1', 'e1');
    expect((await readCalendarLinks('u1')).map((l) => l.eventId)).toEqual(['e2']);
  });

  it('un valor corrupto se trata como sin vínculos', async () => {
    await AsyncStorage.setItem(calendarLinksKey('u1'), '{no es json');
    expect(await readCalendarLinks('u1')).toEqual([]);
    await AsyncStorage.setItem(calendarLinksKey('u1'), '{"a":1}');
    expect(await readCalendarLinks('u1')).toEqual([]);
  });
});
