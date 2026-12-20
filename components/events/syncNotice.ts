import { strings } from '@/constants/strings';
import type { SyncResult } from '@/services/calendarSync';

/**
 * Agrega al aviso de la acción ("Cambios guardados", "Evento eliminado") lo que pasó con el
 * evento exportado, si algo salió distinto de lo esperado. `failedText` permite otro texto para
 * el fallo al eliminar. Un solo aviso a la vez: el `Snackbar` único reemplazaría al anterior.
 */
export function withSyncNotice(
  base: string,
  sync: SyncResult,
  failedText: string = strings.deviceCalendar.syncFailed,
): string {
  const extra =
    sync === 'missing' ? strings.deviceCalendar.syncMissing : sync === 'failed' ? failedText : '';
  return [base, extra].filter(Boolean).join(' ');
}
