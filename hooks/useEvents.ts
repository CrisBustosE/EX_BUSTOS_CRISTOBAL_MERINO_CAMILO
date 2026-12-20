import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

import type { EventInput } from '@/domain/types';
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEventsForMonth,
  updateEvent,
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

export function useUpdateEvent(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => updateEvent(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useDeleteEvent(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => deleteEvent(id),
    onSuccess: () => {
      // El detalle se descarta sin volver a pedirlo: ya no existe y daría "no encontrado".
      client.removeQueries({ queryKey: eventKeys.detail(id) });
      return client.invalidateQueries({ queryKey: eventKeys.months });
    },
  });
}
