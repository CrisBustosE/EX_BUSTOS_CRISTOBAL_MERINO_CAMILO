import { useWindowDimensions, View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { strings } from '@/constants/strings';
import { allowedStatuses, needsAttendanceAnswer } from '@/domain/eventStatus';
import type { Event, EventStatus } from '@/domain/types';
import { useAppTheme } from '@/theme';

// Mismos íconos que el chip (docs/4_DESIGN.md §2.3).
const ICONS: Record<EventStatus, string> = {
  pending: 'help-circle-outline',
  going: 'calendar-clock',
  attended: 'check-circle',
  missed: 'close-circle-outline',
  cancelled: 'cancel',
};

type Props = {
  event: Pick<Event, 'startsAt' | 'status'>;
  now: Date;
  onSelect: (status: EventStatus) => void;
};

/**
 * Selector de estado del detalle (docs/4_DESIGN.md §7.3, docs/2_DOMAIN.md §5.1): opciones según
 * `allowedStatuses` y tarjeta "¿Asististe?" si el evento ya comenzó en `pending` o `going`.
 */
export function StatusSection({ event, now, onSelect }: Props) {
  const { colors } = useAppTheme();
  const allowed = allowedStatuses(event, now);
  // Con la fuente del sistema al 200 % los tres segmentos cortan el texto (docs/4_DESIGN.md §9):
  // las mismas opciones pasan a una columna de botones, con ícono y texto.
  const stacked = useWindowDimensions().fontScale > 1.3;
  // Un estado ya no permitido (p. ej. `going` tras el inicio) no se marca en el selector.
  const selected = allowed.includes(event.status) ? event.status : '';

  return (
    <View style={{ gap: 12 }}>
      {needsAttendanceAnswer(event, now) && (
        <View
          testID="attendance-card"
          style={{
            backgroundColor: colors.secondaryContainer,
            borderRadius: 12,
            padding: 16,
            gap: 12,
          }}
        >
          <Text variant="titleMedium" style={{ color: colors.onSecondaryContainer }}>
            {strings.eventDetail.attendedQuestion}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <AppButton
              mode="contained"
              onPress={() => onSelect('attended')}
              testID="attendance-attended"
              accessibilityLabel={strings.eventStatus.attended}
            >
              {strings.eventStatus.attended}
            </AppButton>
            <AppButton
              mode="contained-tonal"
              onPress={() => onSelect('missed')}
              testID="attendance-missed"
              accessibilityLabel={strings.eventStatus.missed}
            >
              {strings.eventStatus.missed}
            </AppButton>
          </View>
        </View>
      )}
      <Text variant="titleMedium" accessibilityRole="header">
        {strings.eventDetail.statusHeading}
      </Text>
      {stacked ? (
        <View style={{ gap: 8 }}>
          {allowed.map((s) => (
            <AppButton
              key={s}
              mode={s === selected ? 'contained-tonal' : 'outlined'}
              icon={ICONS[s]}
              onPress={() => onSelect(s)}
              testID={`status-option-${s}`}
              accessibilityLabel={strings.eventStatus[s]}
              accessibilityState={{ selected: s === selected }}
            >
              {strings.eventStatus[s]}
            </AppButton>
          ))}
        </View>
      ) : (
        <SegmentedButtons
          value={selected}
          onValueChange={(v) => onSelect(v as EventStatus)}
          buttons={allowed.map((s) => ({
            value: s,
            label: strings.eventStatus[s],
            icon: ICONS[s],
            testID: `status-option-${s}`,
            // Paper no deja pasar de 40 dp con `density`; el relleno del texto lleva el área táctil a 48 dp.
            labelStyle: { paddingVertical: 6 },
            accessibilityLabel: strings.eventStatus[s],
          }))}
        />
      )}
    </View>
  );
}
