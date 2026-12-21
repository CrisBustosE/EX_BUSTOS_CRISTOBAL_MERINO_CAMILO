import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { EventCard } from '@/components/events/EventCard';
import { strings } from '@/constants/strings';
import { formatDayHeading } from '@/domain/dateFormat';
import type { EventSummary } from '@/domain/types';
import { useAppTheme } from '@/theme';

type Props = {
  day: Date;
  events: readonly EventSummary[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  /** Relleno inferior para que la última tarjeta quede libre del FAB (docs/4_DESIGN.md §7.2). */
  bottomPadding: number;
};

/** Lista del día seleccionado con sus estados de carga, error y vacío. */
export function DayEventList({ day, events, loading, failed, onRetry, bottomPadding }: Props) {
  const { colors } = useAppTheme();
  const router = useRouter();

  let placeholder = null;
  if (failed) {
    placeholder = (
      <View
        style={{
          margin: 16,
          padding: 16,
          gap: 8,
          borderRadius: 12,
          backgroundColor: colors.errorContainer,
        }}
        testID="events-error"
      >
        <Text variant="bodyMedium" style={{ color: colors.onErrorContainer }}>
          {strings.calendar.loadError}
        </Text>
        <AppButton
          mode="contained"
          onPress={onRetry}
          buttonColor={colors.error}
          textColor={colors.onError}
          testID="events-retry"
          accessibilityLabel={strings.calendar.retry}
        >
          {strings.calendar.retry}
        </AppButton>
      </View>
    );
  } else if (loading) {
    placeholder = <ActivityIndicator style={{ margin: 24 }} testID="events-loading" />;
  } else {
    placeholder = (
      <View style={{ alignItems: 'center', padding: 24, gap: 4 }} testID="events-empty">
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant, textAlign: 'center' }}>
          {strings.calendar.empty}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant, textAlign: 'center' }}>
          {strings.calendar.emptyHint}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={failed || loading ? [] : events}
      keyExtractor={(event) => event.id}
      renderItem={({ item }) => (
        <EventCard event={item} onPress={() => router.push(`/events/${item.id}`)} />
      )}
      ListHeaderComponent={
        <Text
          variant="titleMedium"
          accessibilityRole="header"
          style={{ paddingHorizontal: 16, paddingVertical: 12 }}
        >
          {formatDayHeading(day)}
        </Text>
      }
      ListEmptyComponent={placeholder}
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      testID="day-event-list"
    />
  );
}
