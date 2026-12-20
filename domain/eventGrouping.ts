import { format } from 'date-fns';

/** Clave `yyyy-MM-dd` (día local) con la que react-native-calendars identifica un día. */
export function dayKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Agrupa los eventos por día local de inicio, ordenados por hora de inicio. Un evento de
 * varios días aparece solo en su día de inicio (docs/4_DESIGN.md §7.2). También agrupa los
 * eventos del dispositivo en la pantalla Importar (§7.6).
 */
export function groupEventsByDay<T extends { startsAt: Date }>(
  events: readonly T[],
): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  const sorted = [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  for (const event of sorted) {
    const key = dayKey(event.startsAt);
    const group = groups.get(key);
    if (group) group.push(event);
    else groups.set(key, [event]);
  }
  return groups;
}
