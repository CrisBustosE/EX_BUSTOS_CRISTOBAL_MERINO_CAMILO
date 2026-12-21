import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

import { useAuth } from '@/components/AuthProvider';
import type { Event, EventInput, EventStatus, EventSummary } from '@/domain/types';
import { syncExportedEvent, unlinkDeletedEvent, type SyncResult } from '@/services/calendarSync';
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEventsForMonth,
  updateEvent,
  updateEventStatus,
} from '@/services/events';

const eventKeys = {
  months: ['events', 'month'] as const,
  month: (month: Date) => ['events', 'month', format(month, 'yyyy-MM')] as const,
  detail: (id: string) => ['events', 'detail', id] as const,
};

/** Eventos del mes de `month` para el calendario. */
export function useEvents(month: Date) {
  return useQuery({
    queryKey: eventKeys.month(month),
    queryFn: () => listEventsForMonth(month),
    staleTime: 60_000,
  });
}

/** Un evento por id; `data` es `null` si no existe. */
export function useEvent(id: string) {
  return useQuery({ queryKey: eventKeys.detail(id), queryFn: () => getEvent(id) });
}

/**
 * Mutaciones con invalidación de la caché de TanStack Query: tras crear, editar o eliminar,
 * los meses y el detalle se vuelven a pedir y el calendario refleja el cambio.
 */
export function useCreateEvent() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => createEvent(input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['events'] }),
  });
}

/** Los vínculos pudieron cambiar (se quitaron o borraron): el detalle debe volver a leerlos. */
const refreshLinks = (client: QueryClient) =>
  client.invalidateQueries({ queryKey: ['calendarLinks'] });

/** Guarda la edición y la propaga al evento exportado; el resultado dice si hay que avisar. */
export function useUpdateEvent(id: string) {
  const client = useQueryClient();
  const userId = useAuth().session?.user.id;
  return useMutation({
    mutationFn: async (input: EventInput): Promise<SyncResult> => {
      await updateEvent(id, input);
      return userId ? syncExportedEvent(userId, id) : 'none';
    },
    onSuccess: () =>
      Promise.all([client.invalidateQueries({ queryKey: ['events'] }), refreshLinks(client)]),
  });
}

/**
 * Cambia el estado con actualización optimista (docs/3_STACK.md §3.5): el detalle y la lista del
 * mes muestran el nuevo estado al instante; si la petición falla se restauran las copias previas.
 */
export function useSetEventStatus(id: string) {
  const client = useQueryClient();
  const userId = useAuth().session?.user.id;
  return useMutation({
    mutationFn: async (status: EventStatus): Promise<SyncResult> => {
      await updateEventStatus(id, status);
      // `cancelled` agrega el prefijo al evento exportado; salir de `cancelled` lo quita.
      return userId ? syncExportedEvent(userId, id) : 'none';
    },
    onMutate: async (status) => {
      await client.cancelQueries({ queryKey: ['events'] });
      const detail = client.getQueryData<Event | null>(eventKeys.detail(id));
      const months = client.getQueriesData<EventSummary[]>({ queryKey: eventKeys.months });
      client.setQueryData<Event | null>(eventKeys.detail(id), (old) =>
        old ? { ...old, status } : old,
      );
      client.setQueriesData<EventSummary[]>({ queryKey: eventKeys.months }, (old) =>
        old?.map((e) => (e.id === id ? { ...e, status } : e)),
      );
      return { detail, months };
    },
    onError: (_error, _status, context) => {
      if (!context) return;
      client.setQueryData(eventKeys.detail(id), context.detail);
      for (const [key, data] of context.months) client.setQueryData(key, data);
    },
    onSettled: () =>
      Promise.all([client.invalidateQueries({ queryKey: ['events'] }), refreshLinks(client)]),
  });
}

export function useDeleteEvent(id: string) {
  const client = useQueryClient();
  const userId = useAuth().session?.user.id;
  return useMutation({
    mutationFn: async (): Promise<SyncResult> => {
      await deleteEvent(id);
      return userId ? unlinkDeletedEvent(userId, id) : 'none';
    },
    onSuccess: () => {
      // El detalle se descarta sin volver a pedirlo: ya no existe y daría "no encontrado".
      client.removeQueries({ queryKey: eventKeys.detail(id) });
      return Promise.all([
        client.invalidateQueries({ queryKey: eventKeys.months }),
        refreshLinks(client),
      ]);
    },
  });
}
