import { useLocalSearchParams } from 'expo-router';
import { addHours, parseISO } from 'date-fns';
import { useState } from 'react';

import { EventForm } from '@/components/events/EventForm';
import { useNotice } from '@/components/NoticeProvider';
import { strings } from '@/constants/strings';
import { defaultStart } from '@/domain/dateFormat';
import type { EventFormValues } from '@/domain/eventSchema';
import { useCreateEvent } from '@/hooks/useEvents';

/** Nuevo evento; `date` (yyyy-MM-dd) es el día seleccionado en el calendario. */
export default function NewEventScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const create = useCreateEvent();
  const showNotice = useNotice();

  const [initialValues] = useState<EventFormValues>(() => {
    const start = defaultStart(date ? parseISO(date) : new Date(), new Date());
    return {
      title: '',
      description: '',
      startsAt: start,
      endsAt: addHours(start, 1),
      place: '',
      weatherLocation: null,
    };
  });

  return (
    <EventForm
      heading={strings.eventForm.newTitle}
      initialValues={initialValues}
      onSubmit={async (input) => {
        await create.mutateAsync(input);
        showNotice(strings.eventForm.created);
      }}
    />
  );
}
