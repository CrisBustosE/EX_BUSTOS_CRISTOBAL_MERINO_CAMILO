import type { Event, EventStatus } from '@/domain/types';

const BEFORE_START: readonly EventStatus[] = ['pending', 'going', 'cancelled'];
const FROM_START: readonly EventStatus[] = ['attended', 'missed', 'cancelled'];

/** Indica si el evento ya comenzó: `startsAt` exactamente igual a `now` cuenta como comenzado. */
export function hasStarted(event: Pick<Event, 'startsAt'>, now: Date): boolean {
  return now.getTime() >= event.startsAt.getTime();
}

/**
 * Estados que el usuario puede elegir para el evento en este momento.
 * Antes del inicio: pending, going y cancelled; desde el inicio: attended, missed y cancelled.
 * Ver docs/2_DOMAIN.md §5.1.
 */
export function allowedStatuses(event: Pick<Event, 'startsAt'>, now: Date): readonly EventStatus[] {
  return hasStarted(event, now) ? FROM_START : BEFORE_START;
}

/**
 * Indica si el detalle debe preguntar "¿Asististe?": el evento ya comenzó y su estado
 * actual (pending o going) quedó fuera de los permitidos. El estado no se cambia solo:
 * se conserva hasta que el usuario responda. Ver docs/2_DOMAIN.md §5.1.
 */
export function needsAttendanceAnswer(
  event: Pick<Event, 'startsAt' | 'status'>,
  now: Date,
): boolean {
  return hasStarted(event, now) && (event.status === 'pending' || event.status === 'going');
}
