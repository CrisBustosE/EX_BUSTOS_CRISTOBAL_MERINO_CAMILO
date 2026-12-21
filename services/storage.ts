import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarLink } from '@/domain/types';

// Almacenamiento local por usuario (docs/2_DOMAIN.md §7.2): las claves llevan el id del usuario
// para que dos cuentas en el mismo dispositivo nunca compartan vínculos.

type StoredLink = Omit<CalendarLink, 'linkedAt'> & { linkedAt: string };

/** Clave de AsyncStorage con los vínculos de calendario de un usuario. */
export const calendarLinksKey = (userId: string) => `calendarLinks:${userId}`;

async function writeLinks(userId: string, links: CalendarLink[]): Promise<void> {
  const stored: StoredLink[] = links.map((l) => ({ ...l, linkedAt: l.linkedAt.toISOString() }));
  await AsyncStorage.setItem(calendarLinksKey(userId), JSON.stringify(stored));
}

/** Vínculos del usuario con eventos del calendario del dispositivo (vacío si no hay o si el valor está corrupto). */
export async function readCalendarLinks(userId: string): Promise<CalendarLink[]> {
  try {
    const raw = await AsyncStorage.getItem(calendarLinksKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as StoredLink[]).map((l) => ({ ...l, linkedAt: new Date(l.linkedAt) }));
  } catch {
    // Un valor corrupto no debe romper el detalle ni la importación: se trata como sin vínculos.
    return [];
  }
}

/**
 * Agrega vínculos en una sola escritura (la importación crea varios a la vez). Mantiene la
 * unicidad de `eventId` y de `deviceEventId` (docs/2_DOMAIN.md §3.3): un vínculo nuevo
 * reemplaza al que ya use alguno de los dos.
 */
export async function addCalendarLinks(userId: string, added: CalendarLink[]): Promise<void> {
  const eventIds = new Set(added.map((l) => l.eventId));
  const deviceEventIds = new Set(added.map((l) => l.deviceEventId));
  const kept = (await readCalendarLinks(userId)).filter(
    (l) => !eventIds.has(l.eventId) && !deviceEventIds.has(l.deviceEventId),
  );
  await writeLinks(userId, [...kept, ...added]);
}

/** Quita el vínculo de un evento; no hace nada si no tenía. */
export async function removeCalendarLink(userId: string, eventId: string): Promise<void> {
  const links = await readCalendarLinks(userId);
  const kept = links.filter((l) => l.eventId !== eventId);
  if (kept.length !== links.length) await writeLinks(userId, kept);
}
