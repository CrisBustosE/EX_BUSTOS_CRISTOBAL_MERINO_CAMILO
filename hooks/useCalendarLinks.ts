import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/components/AuthProvider';
import type { Event } from '@/domain/types';
import { exportEvent } from '@/services/deviceCalendar';
import { addCalendarLinks, readCalendarLinks } from '@/services/storage';

const linksKey = (userId: string | undefined) => ['calendarLinks', userId] as const;

/** Vínculos del usuario con el calendario del dispositivo (docs/2_DOMAIN.md §6.2). */
export function useCalendarLinks() {
  const userId = useAuth().session?.user.id;
  return useQuery({
    queryKey: linksKey(userId),
    queryFn: async () => (userId ? readCalendarLinks(userId) : []),
    enabled: !!userId,
  });
}

/**
 * Exporta un evento al calendario elegido y guarda el vínculo `exported`. Al terminar, invalida
 * los vínculos para que el detalle cambie el botón por el chip "Ya está en tu calendario".
 */
export function useExportEvent() {
  const client = useQueryClient();
  const userId = useAuth().session?.user.id;
  return useMutation({
    mutationFn: async ({ calendarId, event }: { calendarId: string; event: Event }) => {
      if (!userId) throw new Error('Sin sesión');
      const deviceEventId = await exportEvent(calendarId, event);
      await addCalendarLinks(userId, [
        { eventId: event.id, deviceEventId, calendarId, origin: 'exported', linkedAt: new Date() },
      ]);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: linksKey(userId) }),
  });
}
