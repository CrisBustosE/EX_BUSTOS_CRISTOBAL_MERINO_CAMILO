import {
  DeviceEventMissingError,
  deleteExportedEvent,
  updateExportedEvent,
} from '@/services/deviceCalendar';
import { getEvent } from '@/services/events';
import { readCalendarLinks, removeCalendarLink } from '@/services/storage';

// Propagación app → dispositivo de los vínculos (docs/2_DOMAIN.md §6.2). Se ejecuta DESPUÉS de
// que el cambio se guardó en Supabase: un fallo del calendario nunca deshace ni bloquea el
// evento, solo se informa con el resultado.

/**
 * - `none`: el evento no tiene vínculo que propagar.
 * - `synced`: el evento del dispositivo quedó al día (o se borró).
 * - `missing`: el evento ya no existía en el dispositivo; se quitó el vínculo.
 * - `failed`: el calendario no respondió (p. ej. permiso revocado); el vínculo se conserva.
 */
export type SyncResult = 'none' | 'synced' | 'missing' | 'failed';

async function findLink(userId: string, eventId: string) {
  return (await readCalendarLinks(userId)).find((l) => l.eventId === eventId);
}

/**
 * Refleja en el calendario el estado actual de un evento exportado (edición o cambio de estado,
 * incluido el prefijo de `cancelled`). Los vínculos `imported` nunca se modifican.
 */
export async function syncExportedEvent(userId: string, eventId: string): Promise<SyncResult> {
  try {
    const link = await findLink(userId, eventId);
    if (link?.origin !== 'exported') return 'none';
    const event = await getEvent(eventId);
    if (!event) return 'none';
    await updateExportedEvent(link.deviceEventId, event);
    return 'synced';
  } catch (error) {
    if (!(error instanceof DeviceEventMissingError)) return 'failed';
    await removeCalendarLink(userId, eventId);
    return 'missing';
  }
}

/**
 * Limpia el vínculo de un evento ya eliminado. Un vínculo `exported` borra además el evento del
 * dispositivo; uno `imported` solo se quita, porque el evento original es del usuario.
 */
export async function unlinkDeletedEvent(userId: string, eventId: string): Promise<SyncResult> {
  const link = await findLink(userId, eventId);
  if (!link) return 'none';
  let result: SyncResult = 'synced';
  if (link.origin === 'exported') {
    try {
      await deleteExportedEvent(link.deviceEventId);
    } catch (error) {
      result = error instanceof DeviceEventMissingError ? 'missing' : 'failed';
    }
  }
  // El evento de la app ya no existe: el vínculo no sirve aunque el calendario haya fallado.
  await removeCalendarLink(userId, eventId);
  return result;
}
