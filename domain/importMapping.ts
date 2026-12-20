import { addHours } from 'date-fns';

import { strings } from '@/constants/strings';
import type { CalendarLink, EventInput } from '@/domain/types';
import type { DeviceEvent } from '@/services/deviceCalendar';

// Importación del calendario del dispositivo (docs/2_DOMAIN.md §6.2). Funciones puras: lo que
// llega del calendario es ajeno y puede violar los `check` de `events` (docs/2_DOMAIN.md §7.1),
// así que se ajusta antes de insertar en vez de dejar que falle toda la importación.

const MAX_TITLE = 100;
const MAX_DESCRIPTION = 1000;
const MAX_PLACE = 200;

/**
 * Convierte un evento del dispositivo en los datos de un `Event` nuevo. Un título vacío pasa a
 * "Sin título"; los textos largos se recortan al máximo permitido y un término que no es
 * posterior al inicio se corrige a inicio + 1 h.
 */
export function deviceEventToInput(event: DeviceEvent): EventInput {
  return {
    title: event.title.trim().slice(0, MAX_TITLE).trim() || strings.importScreen.untitled,
    description: event.description?.trim().slice(0, MAX_DESCRIPTION) || null,
    place: event.place?.trim().slice(0, MAX_PLACE) || null,
    startsAt: event.startsAt,
    endsAt: event.endsAt > event.startsAt ? event.endsAt : addHours(event.startsAt, 1),
    weatherLocation: null,
  };
}

/**
 * Vínculo que ya cubre a un evento del dispositivo, si lo hay. Un vínculo `imported` coincide
 * con el id compuesto `"{id}:{inicio}"`; uno `exported` guarda solo el id del proveedor, así
 * que cubre todas las repeticiones que empiezan con él: un evento que la propia app creó en el
 * calendario no debe ofrecerse de nuevo para importar.
 */
export function findCoveringLink(
  links: readonly CalendarLink[],
  deviceEventId: string,
): CalendarLink | undefined {
  return links.find(
    (l) =>
      l.deviceEventId === deviceEventId ||
      (l.origin === 'exported' && deviceEventId.startsWith(`${l.deviceEventId}:`)),
  );
}
