import {
  EVENT_STATUSES,
  REMINDER_OFFSETS,
  type Event,
  type EventInput,
  type EventStatus,
  type EventSummary,
  type ReminderOffset,
} from '@/domain/types';
import type { Database } from '@/types/database';

/** Fila de `public.events` tal como la devuelve Supabase (columnas en snake_case). */
export type EventRow = Database['public']['Tables']['events']['Row'];

/** Datos para insertar o actualizar una fila de `public.events`. */
export type EventWrite = Pick<
  Database['public']['Tables']['events']['Insert'],
  | 'title'
  | 'description'
  | 'starts_at'
  | 'ends_at'
  | 'place'
  | 'weather_location_name'
  | 'weather_latitude'
  | 'weather_longitude'
>;

/** Fila parcial que devuelve la consulta de la lista (solo las columnas necesarias). */
export type EventSummaryRow = Pick<
  EventRow,
  'id' | 'title' | 'starts_at' | 'ends_at' | 'place' | 'status'
>;

function isEventStatus(value: string): value is EventStatus {
  return (EVENT_STATUSES as readonly string[]).includes(value);
}

function isReminderOffset(value: number): value is ReminderOffset {
  return (REMINDER_OFFSETS as readonly number[]).includes(value);
}

/**
 * Convierte una fila de Supabase en un `Event` del dominio (snake_case → camelCase).
 * La base de datos ya garantiza `status` y la ubicación todo o nada con `check`; si aun así
 * llega un valor inesperado, se lanza un error en vez de mostrar datos inconsistentes.
 */
export function eventFromRow(row: EventRow): Event {
  if (!isEventStatus(row.status)) {
    throw new Error(`Estado de evento desconocido: ${row.status}`);
  }
  const { weather_location_name: name, weather_latitude: lat, weather_longitude: lon } = row;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    startsAt: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
    place: row.place,
    weatherLocation:
      name !== null && lat !== null && lon !== null
        ? { name, latitude: lat, longitude: lon }
        : null,
    status: row.status,
    reminderOffset:
      row.reminder_offset_minutes !== null && isReminderOffset(row.reminder_offset_minutes)
        ? row.reminder_offset_minutes
        : null,
    createdAt: new Date(row.created_at),
  };
}

/** Convierte la fila parcial de la lista del calendario en un `EventSummary`. */
export function summaryFromRow(row: EventSummaryRow): EventSummary {
  if (!isEventStatus(row.status)) {
    throw new Error(`Estado de evento desconocido: ${row.status}`);
  }
  return {
    id: row.id,
    title: row.title,
    startsAt: new Date(row.starts_at),
    endsAt: new Date(row.ends_at),
    place: row.place,
    status: row.status,
  };
}

/**
 * Convierte los datos validados del formulario en columnas de Supabase (camelCase → snake_case).
 * Nunca incluye `user_id`: lo asigna la base de datos con `auth.uid()` (docs/2_DOMAIN.md §6.1).
 */
export function eventToWrite(input: EventInput): EventWrite {
  return {
    title: input.title,
    description: input.description,
    starts_at: input.startsAt.toISOString(),
    ends_at: input.endsAt.toISOString(),
    place: input.place,
    weather_location_name: input.weatherLocation?.name ?? null,
    weather_latitude: input.weatherLocation?.latitude ?? null,
    weather_longitude: input.weatherLocation?.longitude ?? null,
  };
}
