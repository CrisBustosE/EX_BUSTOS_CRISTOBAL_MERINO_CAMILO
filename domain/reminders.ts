import type { Event } from '@/domain/types';

const MINUTE_MS = 60 * 1000;

/**
 * Momento en que suena el recordatorio: `startsAt − reminderOffset`.
 * Devuelve `null` si el evento no tiene recordatorio. Ver docs/2_DOMAIN.md §6.3.
 */
export function fireAt(event: Pick<Event, 'startsAt' | 'reminderOffset'>): Date | null {
  if (event.reminderOffset === null) {
    return null;
  }
  return new Date(event.startsAt.getTime() - event.reminderOffset * MINUTE_MS);
}

/**
 * Indica si hay que programar el recordatorio: tiene `reminderOffset`, `fireAt` es futuro
 * y el evento no está cancelado. Ver docs/2_DOMAIN.md §6.3.
 */
export function shouldScheduleReminder(
  event: Pick<Event, 'startsAt' | 'reminderOffset' | 'status'>,
  now: Date,
): boolean {
  const at = fireAt(event);
  return at !== null && at.getTime() > now.getTime() && event.status !== 'cancelled';
}
