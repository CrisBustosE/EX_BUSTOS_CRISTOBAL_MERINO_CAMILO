import { format } from 'date-fns';

import type { EventSummary } from '@/domain/types';

/** Clave `yyyy-MM-dd` (día local) con la que react-native-calendars identifica un día. */
export function dayKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Agrupa los eventos por día local de inicio, ordenados por hora de inicio. Un evento de
 * varios días aparece solo en su día de inicio (docs/4_DESIGN.md §7.2).
 */
export function groupEventsByDay(events: readonly EventSummary[]): Map<string, EventSummary[]> {
  const groups = new Map<string, EventSummary[]>();
  const sorted = [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  for (const event of sorted) {
    const key = dayKey(event.startsAt);
    const group = groups.get(key);
    if (group) group.push(event);
    else groups.set(key, [event]);
  }
  return groups;
}
