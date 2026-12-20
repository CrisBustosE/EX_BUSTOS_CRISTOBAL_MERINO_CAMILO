import { View } from 'react-native';
import { Appbar, Text } from 'react-native-paper';

import { AppMenu } from '@/components/AppMenu';
import { strings } from '@/constants/strings';
import { useAppTheme } from '@/theme';

// Marcador de la fase 0; la fase 4 lo reemplaza por el calendario.
export default function HomeScreen() {
  const { colors } = useAppTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Appbar.Header>
        <Appbar.Content title={strings.app.name} />
        <AppMenu />
      </Appbar.Header>
      <View style={{ padding: 16, gap: 4 }}>
        <Text variant="headlineSmall" style={{ color: colors.primary }}>
          {strings.app.name}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {strings.app.tagline}
        </Text>
      </View>
    </View>
  );
}
