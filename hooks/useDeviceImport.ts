import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/components/AuthProvider';
import { deviceEventToInput } from '@/domain/importMapping';
import { listDeviceEvents, type DeviceEvent } from '@/services/deviceCalendar';
import { createEvents } from '@/services/events';
import { addCalendarLinks } from '@/services/storage';

/** Eventos del calendario del dispositivo entre `from` y `to`; solo se piden con permiso. */
export function useDeviceEvents(from: Date, to: Date, enabled: boolean) {
  return useQuery({
    queryKey: ['deviceEvents', from.getTime(), to.getTime()],
    queryFn: () => listDeviceEvents(from, to),
    enabled,
  });
}

/**
 * Importa los eventos elegidos: los crea todos en Supabase (todos o ninguno) y recién entonces
 * guarda un vínculo `imported` por cada uno, así un fallo no deja vínculos sin evento. Cada
 * evento queda con `status = pending` (docs/2_DOMAIN.md §6.2). Devuelve cuántos importó.
 */
export function useImportEvents() {
  const client = useQueryClient();
  const userId = useAuth().session?.user.id;
  return useMutation({
    mutationFn: async (selected: DeviceEvent[]): Promise<number> => {
      if (!userId) throw new Error('Sin sesión');
      const ids = await createEvents(selected.map(deviceEventToInput));
      await addCalendarLinks(
        userId,
        selected.map((e, i) => ({
          eventId: ids[i],
          deviceEventId: e.deviceEventId,
          calendarId: e.calendarId,
          origin: 'imported' as const,
          linkedAt: new Date(),
        })),
      );
      return selected.length;
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['events'] }),
        client.invalidateQueries({ queryKey: ['calendarLinks'] }),
      ]),
  });
}
