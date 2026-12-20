import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { Event, EventSummary } from '@/domain/types';
import { useSetEventStatus } from '@/hooks/useEvents';
import { updateEventStatus } from '@/services/events';

jest.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({ session: { user: { id: 'u1' } }, loading: false }),
}));
jest.mock('@/services/calendarSync', () => ({
  syncExportedEvent: jest.fn().mockResolvedValue('none'),
  unlinkDeletedEvent: jest.fn().mockResolvedValue('none'),
}));
jest.mock('@/services/events', () => ({
  updateEventStatus: jest.fn(),
  createEvent: jest.fn(),
  deleteEvent: jest.fn(),
  getEvent: jest.fn(),
  listEventsForMonth: jest.fn(),
  updateEvent: jest.fn(),
}));

const updateMock = jest.mocked(updateEventStatus);

const summary = (id: string, status: EventSummary['status']): EventSummary => ({
  id,
  title: id,
  startsAt: new Date(2026, 11, 20, 9),
  endsAt: new Date(2026, 11, 20, 10),
  place: null,
  status,
});
const detail = { ...summary('e1', 'pending'), description: null, weatherLocation: null } as Event;

const DETAIL_KEY = ['events', 'detail', 'e1'];
const MONTH_KEY = ['events', 'month', '2026-12'];

function setup() {
  // gcTime infinito y sin reintentos: la caché sembrada a mano no se descarta durante el test.
  const client = new QueryClient({
    defaultOptions: {
      queries: { gcTime: Infinity, retry: false, staleTime: Infinity },
      mutations: { gcTime: Infinity, retry: false },
    },
  });
  client.setQueryData(DETAIL_KEY, detail);
  client.setQueryData(MONTH_KEY, [summary('e1', 'pending'), summary('e2', 'going')]);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('useSetEventStatus', () => {
  beforeEach(() => updateMock.mockReset());

  it('muestra el nuevo estado al instante, antes de que responda el servidor', async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    updateMock.mockReturnValue(promise);
    const { client, wrapper } = setup();
    const { result } = await renderHook(() => useSetEventStatus('e1'), { wrapper });

    await act(async () => result.current.mutate('going'));

    await waitFor(() => {
      expect(client.getQueryData<Event>(DETAIL_KEY)?.status).toBe('going');
    });
    const month = client.getQueryData<EventSummary[]>(MONTH_KEY);
    expect(month?.map((e) => e.status)).toEqual(['going', 'going']);
    await act(async () => resolve());
  });

  it('si falla, restaura el detalle y la lista del mes sin tocar otros eventos', async () => {
    updateMock.mockRejectedValue(new Error('boom'));
    const { client, wrapper } = setup();
    const { result } = await renderHook(() => useSetEventStatus('e1'), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('cancelled').catch(() => {});
    });

    expect(client.getQueryData<Event>(DETAIL_KEY)?.status).toBe('pending');
    const month = client.getQueryData<EventSummary[]>(MONTH_KEY);
    expect(month?.map((e) => e.status)).toEqual(['pending', 'going']);
  });
});
