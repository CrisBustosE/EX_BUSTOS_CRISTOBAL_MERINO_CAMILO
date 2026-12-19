import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Chip } from 'react-native-paper';

import { strings } from '@/constants/strings';
import type { EventStatus } from '@/domain/types';
import { useAppTheme, type AppTheme } from '@/theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type Look = { icon: IconName; background: string; foreground: string; outlined?: boolean };

// Colores e íconos de docs/4_DESIGN.md §2.3: el estado siempre lleva ícono + texto.
function lookFor(status: EventStatus, colors: AppTheme['colors']): Look {
  switch (status) {
    case 'pending':
      return {
        icon: 'help-circle-outline',
        background: colors.surface,
        foreground: colors.onSurfaceVariant,
        outlined: true,
      };
    case 'going':
      return {
        icon: 'calendar-clock',
        background: colors.primaryContainer,
        foreground: colors.onPrimaryContainer,
      };
    case 'attended':
      return {
        icon: 'check-circle',
        background: colors.successContainer,
        foreground: colors.onSuccessContainer,
      };
    case 'missed':
      return {
        icon: 'close-circle-outline',
        background: colors.tertiaryContainer,
        foreground: colors.onTertiaryContainer,
      };
    case 'cancelled':
      return {
        icon: 'cancel',
        background: colors.surfaceVariant,
        foreground: colors.onSurfaceVariant,
      };
  }
}

/** Chip con el estado de asistencia del evento (docs/2_DOMAIN.md §5.1). */
export function StatusChip({ status }: { status: EventStatus }) {
  const { colors } = useAppTheme();
  const look = lookFor(status, colors);
  const label = strings.eventStatus[status];

  return (
    // El `Chip` de Paper es siempre pulsable para TalkBack ("toca dos veces para activar"); como
    // aquí solo informa, se expone un único elemento de texto y el chip queda oculto.
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Estado: ${label}`}
      testID={`status-chip-${status}`}
      style={{ alignSelf: 'flex-start' }}
    >
      <View importantForAccessibility="no-hide-descendants">
        <Chip
          icon={({ size }) => (
            <MaterialCommunityIcons name={look.icon} size={size} color={look.foreground} />
          )}
          mode={look.outlined ? 'outlined' : 'flat'}
          textStyle={{ color: look.foreground }}
          style={[
            { backgroundColor: look.background },
            look.outlined && { borderColor: colors.outline },
          ]}
        >
          {label}
        </Chip>
      </View>
    </View>
  );
}
