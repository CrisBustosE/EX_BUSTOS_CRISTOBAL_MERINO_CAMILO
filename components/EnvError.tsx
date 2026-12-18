import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native-paper';

import { strings } from '@/constants/strings';
import { useAppTheme } from '@/theme';

export function EnvError({ names }: { names: string[] }) {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView testID="env-error" style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 16, gap: 8 }}>
        <Text variant="headlineSmall" style={{ color: colors.error }} accessibilityRole="header">
          {strings.envError.title}
        </Text>
        <Text variant="bodyLarge" style={{ color: colors.onSurface }}>
          {strings.envError.body.replace('{names}', names.join(', '))}
        </Text>
      </View>
    </SafeAreaView>
  );
}
