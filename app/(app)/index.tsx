import { useRouter } from 'expo-router';
import { parseISO, startOfMonth } from 'date-fns';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Appbar, FAB } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppbarTitle } from '@/components/AppbarTitle';
import { AppMenu } from '@/components/AppMenu';
import { DayEventList } from '@/components/events/DayEventList';
import { MonthCalendar } from '@/components/events/MonthCalendar';
import { strings } from '@/constants/strings';
import { dayKey, groupEventsByDay } from '@/domain/eventGrouping';
import { useEvents } from '@/hooks/useEvents';
import { useAppTheme } from '@/theme';

// Alto del FAB extendido (56) + margen (16): la lista deja ese espacio libre abajo.
const FAB_CLEARANCE = 56 + 16 + 16;

/** Pantalla principal: calendario del mes y lista del día seleccionado (docs/4_DESIGN.md §7.2). */
export default function CalendarScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [selected, setSelected] = useState(() => dayKey(new Date()));
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [menuOpen, setMenuOpen] = useState(false);
  const { data, isPending, isError, refetch } = useEvents(month);

  const byDay = useMemo(() => groupEventsByDay(data ?? []), [data]);
  const counts = useMemo(
    () => new Map([...byDay].map(([day, events]) => [day, events.length])),
    [byDay],
  );

  return (
    // Con el menú abierto el lector solo ve sus opciones (van en un `Portal`, fuera de esta
    // vista); si no, recorre el calendario de atrás antes de llegar a ellas (4_DESIGN.md §9).
    <View
      style={{ flex: 1, backgroundColor: colors.background }}
      importantForAccessibility={menuOpen ? 'no-hide-descendants' : 'auto'}
    >
      <Appbar.Header>
        <AppbarTitle title={strings.app.name} />
        <AppMenu visible={menuOpen} onVisibleChange={setMenuOpen} />
      </Appbar.Header>

      <MonthCalendar
        selected={selected}
        counts={counts}
        onSelect={setSelected}
        onMonthChange={setMonth}
      />

      <DayEventList
        day={parseISO(selected)}
        events={byDay.get(selected) ?? []}
        loading={isPending}
        failed={isError}
        onRetry={() => void refetch()}
        bottomPadding={FAB_CLEARANCE + insets.bottom}
      />

      <FAB
        icon="plus"
        label={strings.calendar.newEvent}
        onPress={() => router.push(`/events/new?date=${selected}`)}
        style={{ position: 'absolute', right: 16, bottom: 16 + insets.bottom }}
        testID="fab-new-event"
        accessibilityLabel={strings.calendar.newEvent}
      />
    </View>
  );
}
