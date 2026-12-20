import * as Calendar from 'expo-calendar/legacy';

import { strings } from '@/constants/strings';
import { isAllDay } from '@/domain/dateFormat';
import type { Event } from '@/domain/types';

// Calendario del dispositivo (expo-calendar, API `legacy`: funciones sueltas y estables, a
// diferencia de la API de clases, que aún evoluciona). Patrón Adaptador: la UI no conoce la
// librería. Las reglas de vínculos están en docs/2_DOMAIN.md §6.2; la UI decide cuándo mostrar
// el Dialog previo al permiso (docs/4_DESIGN.md §7.7).

/**
 * Estado del permiso de calendario:
 * - `undetermined`: nunca se pidió; se puede mostrar el diálogo del sistema.
 * - `denied`: se negó, pero el sistema aún puede volver a preguntar.
 * - `blocked`: se negó y el sistema ya no pregunta; solo se activa desde Ajustes.
 */
export type CalendarPermission = 'granted' | 'undetermined' | 'denied' | 'blocked';

function toPermission(response: Calendar.PermissionResponse): CalendarPermission {
  if (response.granted) return 'granted';
  // `PermissionStatus` no se exporta desde `expo-calendar/legacy`; se compara su valor de texto.
  if (String(response.status) === 'undetermined') return 'undetermined';
  return response.canAskAgain ? 'denied' : 'blocked';
}

/** Consulta el permiso sin mostrar nada al usuario. */
export async function getCalendarPermission(): Promise<CalendarPermission> {
  return toPermission(await Calendar.getCalendarPermissionsAsync());
}

/** Muestra el diálogo del sistema (si todavía puede) y devuelve el resultado. */
export async function requestCalendarPermission(): Promise<CalendarPermission> {
  return toPermission(await Calendar.requestCalendarPermissionsAsync());
}

/** Calendario del dispositivo donde se puede guardar. */
export type WritableCalendar = { id: string; title: string };

/** Calendarios que admiten escritura; los de solo lectura no se ofrecen al exportar. */
export async function listWritableCalendars(): Promise<WritableCalendar[]> {
  const calendars = await Calendar.getCalendarsAsync();
  return calendars.filter((c) => c.allowsModifications).map((c) => ({ id: c.id, title: c.title }));
}

/** El evento exportado ya no existe en el dispositivo (se borró fuera de la app). */
export class DeviceEventMissingError extends Error {
  constructor(deviceEventId: string) {
    super(`El evento ${deviceEventId} ya no existe en el calendario del dispositivo`);
    this.name = 'DeviceEventMissingError';
  }
}

type ExportableEvent = Pick<
  Event,
  'title' | 'description' | 'place' | 'startsAt' | 'endsAt' | 'status'
>;

/**
 * Campos del evento del dispositivo. Un evento de día completo se guarda como `allDay` con
 * fechas a medianoche UTC y `timeZone: 'UTC'`, que es lo que exige el proveedor de Android;
 * si no, el calendario lo mostraría como un bloque de 24 h. El estado `cancelled` agrega el
 * prefijo al título (docs/2_DOMAIN.md §6.2).
 */
function toDeviceDetails(event: ExportableEvent): Partial<Calendar.Event> {
  const base = {
    title:
      event.status === 'cancelled'
        ? strings.deviceCalendar.cancelledPrefix + event.title
        : event.title,
    notes: event.description ?? '',
    location: event.place ?? '',
  };
  if (!isAllDay(event)) {
    return { ...base, allDay: false, startDate: event.startsAt, endDate: event.endsAt };
  }
  const midnightUtc = (d: Date) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return {
    ...base,
    allDay: true,
    timeZone: 'UTC',
    startDate: midnightUtc(event.startsAt),
    endDate: midnightUtc(event.endsAt),
  };
}

/** Crea el evento en el calendario elegido y devuelve su id en el dispositivo. */
export function exportEvent(calendarId: string, event: ExportableEvent): Promise<string> {
  return Calendar.createEventAsync(calendarId, toDeviceDetails(event));
}

// La API no distingue "no existe" de otros fallos más que por el código del error.
async function ensureExists(deviceEventId: string): Promise<void> {
  try {
    await Calendar.getEventAsync(deviceEventId);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'E_EVENT_NOT_FOUND') {
      throw new DeviceEventMissingError(deviceEventId);
    }
    throw error;
  }
}

/**
 * Actualiza un evento exportado con los datos actuales del evento (incluido el prefijo de
 * `cancelled`). Lanza `DeviceEventMissingError` si ya no existe: el llamador quita el vínculo.
 */
export async function updateExportedEvent(
  deviceEventId: string,
  event: ExportableEvent,
): Promise<void> {
  await ensureExists(deviceEventId);
  await Calendar.updateEventAsync(deviceEventId, toDeviceDetails(event));
}

/** Borra un evento exportado; lanza `DeviceEventMissingError` si ya no existe. */
export async function deleteExportedEvent(deviceEventId: string): Promise<void> {
  await ensureExists(deviceEventId);
  await Calendar.deleteEventAsync(deviceEventId);
}

/** Evento del calendario del dispositivo, listo para importar. */
export type DeviceEvent = {
  /** `"{id del proveedor}:{inicio ISO UTC}"`: distingue las repeticiones (docs/2_DOMAIN.md §6.2). */
  deviceEventId: string;
  calendarId: string;
  calendarTitle: string;
  title: string;
  description: string | null;
  place: string | null;
  startsAt: Date;
  endsAt: Date;
};

// Un día completo llega como medianoche UTC; se pasa a 00:00 local del mismo día de calendario.
const utcMidnightToLocal = (d: Date) =>
  new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

function toDeviceEvent(e: Calendar.Event, calendarTitle: string): DeviceEvent {
  const start = new Date(e.startDate);
  const end = new Date(e.endDate);
  let startsAt = start;
  let endsAt = end;
  if (e.allDay) {
    startsAt = utcMidnightToLocal(start);
    endsAt = utcMidnightToLocal(end);
    // Un día completo de un solo día termina a las 00:00 del día siguiente (§6.2).
    if (endsAt <= startsAt)
      endsAt = new Date(startsAt.getFullYear(), startsAt.getMonth(), startsAt.getDate() + 1);
  }
  return {
    deviceEventId: `${e.id}:${start.toISOString()}`,
    calendarId: e.calendarId,
    calendarTitle,
    title: e.title,
    description: e.notes || null,
    place: e.location || null,
    startsAt,
    endsAt,
  };
}

/**
 * Eventos de todos los calendarios visibles entre `from` y `to`, ordenados por inicio. Cada
 * repetición de un evento recurrente llega como un evento independiente. Android solo devuelve
 * los que empiezan desde `from` y terminan hasta `to`.
 */
export async function listDeviceEvents(from: Date, to: Date): Promise<DeviceEvent[]> {
  const calendars = await Calendar.getCalendarsAsync();
  if (calendars.length === 0) return [];
  const events = await Calendar.getEventsAsync(
    calendars.map((c) => c.id),
    from,
    to,
  );
  const titles = new Map(calendars.map((c) => [c.id, c.title]));
  return events
    .map((e) => toDeviceEvent(e, titles.get(e.calendarId) ?? ''))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}
