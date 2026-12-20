import { View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { StatusChip } from '@/components/events/StatusChip';
import { eventCardLabel, formatRailTime } from '@/domain/dateFormat';
import type { EventSummary } from '@/domain/types';
import { useAppTheme } from '@/theme';

type Props = { event: EventSummary; onPress: () => void };

/**
 * Fila de la lista del día: riel horario (hora + línea cobalto) y tarjeta con título, lugar y
 * estado (docs/4_DESIGN.md §7.2). La tarjeta entera es un solo elemento accesible.
 */
export function EventCard({ event, onPress }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8 }}>
      {/* minWidth/maxWidth: con la fuente al 200 % la hora no debe partirse (docs/4_DESIGN.md §9) */}
      <View
        style={{ minWidth: 56, maxWidth: 112, flexShrink: 0, paddingRight: 6 }}
        importantForAccessibility="no-hide-descendants"
      >
        <Text
          variant="titleSmall"
          style={{ color: colors.onSurface, fontVariant: ['tabular-nums'] }}
        >
          {formatRailTime(event)}
        </Text>
      </View>
      <View
        style={{ width: 2, backgroundColor: colors.primary, marginRight: 12 }}
        importantForAccessibility="no-hide-descendants"
      />
      {/* Paper `Card` pone la etiqueta en un contenedor no enfocable: aquí el elemento pulsable es
          el que lleva la etiqueta y oculta a sus hijos, así TalkBack lee la tarjeta una sola vez. */}
      <TouchableRipple
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={eventCardLabel(event)}
        testID={`event-card-${event.id}`}
        borderless
        style={{
          flex: 1,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.outline,
          backgroundColor: colors.surface,
        }}
      >
        <View
          importantForAccessibility="no-hide-descendants"
          style={{ gap: 4, paddingHorizontal: 16, paddingVertical: 16 }}
        >
          <Text
            variant="titleMedium"
            style={event.status === 'cancelled' && { textDecorationLine: 'line-through' }}
          >
            {event.title}
          </Text>
          {event.place && (
            <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
              {event.place}
            </Text>
          )}
          <StatusChip status={event.status} />
        </View>
      </TouchableRipple>
    </View>
  );
}
