import NetInfo from '@react-native-community/netinfo';
import { addMonths, startOfMonth } from 'date-fns';

import { eventFromRow, eventToWrite, summaryFromRow } from '@/domain/eventMapping';
import type { Event, EventInput, EventStatus, EventSummary } from '@/domain/types';
import { supabase } from '@/lib/supabase';

/** No hay conexión: la UI muestra el aviso y conserva lo escrito. Ver docs/1_BRIEF.md §8.6. */
export class OfflineError extends Error {
  constructor() {
    super('Sin conexión');
    this.name = 'OfflineError';
  }
}

// Supabase no lanza ante un fallo de red: lo devuelve en `error` sin código de Postgres.
const NETWORK_FAILURE = /network request failed|failed to fetch|abort/i;

function throwIfFailed(error: { message: string; code?: string } | null): void {
  if (!error) return;
  if (NETWORK_FAILURE.test(error.message)) throw new OfflineError();
  throw new Error(error.message);
}

/** Falla antes de la petición si el dispositivo declara no tener red (evita esperar un timeout). */
async function ensureOnline(): Promise<void> {
  if ((await NetInfo.fetch()).isConnected === false) throw new OfflineError();
}

/**
 * Eventos que empiezan en el mes de `month`. Pide solo las columnas de la lista y filtra por
 * rango sobre el índice `(user_id, starts_at)` (docs/3_STACK.md §3.3, §3.5).
 */
export async function listEventsForMonth(month: Date): Promise<EventSummary[]> {
  await ensureOnline();
  const from = startOfMonth(month);
  const to = addMonths(from, 1);
  const { data, error } = await supabase
    .from('events')
    .select('id, title, starts_at, ends_at, place, status')
    .gte('starts_at', from.toISOString())
    .lt('starts_at', to.toISOString())
    .order('starts_at');
  throwIfFailed(error);
  return (data ?? []).map(summaryFromRow);
}

/** Un evento por id, o `null` si no existe o no es del usuario (RLS no lo devuelve). */
export async function getEvent(id: string): Promise<Event | null> {
  await ensureOnline();
  const { data, error } = await supabase.from('events').select('*').eq('id', id).maybeSingle();
  throwIfFailed(error);
  return data ? eventFromRow(data) : null;
}

/** Crea un evento; `user_id` lo asigna la base de datos con `auth.uid()`. */
export async function createEvent(input: EventInput): Promise<void> {
  await ensureOnline();
  const { error } = await supabase.from('events').insert(eventToWrite(input));
  throwIfFailed(error);
}

/**
 * Crea varios eventos en una sola sentencia (todos o ninguno) y devuelve sus ids en el mismo
 * orden que `inputs`. Lo usa la importación, que necesita el id de cada evento para su vínculo.
 */
export async function createEvents(inputs: EventInput[]): Promise<string[]> {
  await ensureOnline();
  const { data, error } = await supabase
    .from('events')
    .insert(inputs.map(eventToWrite))
    .select('id');
  throwIfFailed(error);
  return (data ?? []).map((row) => row.id);
}

/** Cambia solo el estado de asistencia de un evento (docs/2_DOMAIN.md §5.1). */
export async function updateEventStatus(id: string, status: EventStatus): Promise<void> {
  await ensureOnline();
  const { error } = await supabase.from('events').update({ status }).eq('id', id);
  throwIfFailed(error);
}

/** Actualiza los datos editables de un evento (el estado se cambia con `updateEventStatus`). */
export async function updateEvent(id: string, input: EventInput): Promise<void> {
  await ensureOnline();
  const { error } = await supabase.from('events').update(eventToWrite(input)).eq('id', id);
  throwIfFailed(error);
}

/** Elimina un evento. */
export async function deleteEvent(id: string): Promise<void> {
  await ensureOnline();
  const { error } = await supabase.from('events').delete().eq('id', id);
  throwIfFailed(error);
}
