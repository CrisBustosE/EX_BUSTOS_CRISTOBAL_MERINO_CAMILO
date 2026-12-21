import { useLocalSearchParams } from 'expo-router';

import { EventForm } from '@/components/events/EventForm';
import { EventLoadState } from '@/components/events/EventLoadState';
import { withSyncNotice } from '@/components/events/syncNotice';
import { useNotice } from '@/components/NoticeProvider';
import { strings } from '@/constants/strings';
import { useEvent, useUpdateEvent } from '@/hooks/useEvents';

/** Editar evento (docs/4_DESIGN.md §7.4). */
export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useEvent(id);
  const update = useUpdateEvent(id);
  const showNotice = useNotice();
  const event = query.data;

  if (!event) return <EventLoadState query={query} />;

  return (
    <EventForm
      heading={strings.eventForm.editTitle}
      initialValues={{
        title: event.title,
        description: event.description ?? '',
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        place: event.place ?? '',
        weatherLocation: event.weatherLocation,
      }}
      onSubmit={async (input) => {
        const sync = await update.mutateAsync(input);
        showNotice(withSyncNotice(strings.eventForm.saved, sync));
      }}
    />
  );
}
