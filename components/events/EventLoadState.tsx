import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { ActivityIndicator, Appbar, Text } from 'react-native-paper';
import { AppbarTitle } from '@/components/AppbarTitle';
import { AppButton } from '@/components/AppButton';

import { strings } from '@/constants/strings';
import { touchTarget, useAppTheme } from '@/theme';

type Props = { query: { isPending: boolean; isError: boolean; refetch: () => unknown } };

/**
 * Pantalla de un evento que aún no hay que mostrar: cargando, con error (con "Reintentar") o
 * inexistente (otro usuario o ya eliminado). Compartida por el detalle y la edición.
 */
export function EventLoadState({ query }: Props) {
  const { colors } = useAppTheme();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Appbar.Header>
        <Appbar.BackAction
          style={touchTarget}
          onPress={() => router.back()}
          testID="event-back"
          accessibilityLabel={strings.eventDetail.back}
        />
        <AppbarTitle title={strings.eventDetail.title} />
      </Appbar.Header>
      <View style={{ padding: 24, alignItems: 'center', gap: 8 }}>
        {query.isPending && <ActivityIndicator testID="event-loading" />}
        {query.isError && (
          <>
            <Text variant="bodyMedium" style={{ color: colors.error }}>
              {strings.eventDetail.loadError}
            </Text>
            <AppButton
              mode="contained"
              onPress={() => void query.refetch()}
              testID="event-retry"
              accessibilityLabel={strings.eventDetail.retry}
            >
              {strings.eventDetail.retry}
            </AppButton>
          </>
        )}
        {!query.isPending && !query.isError && (
          <Text variant="bodyMedium" testID="event-not-found">
            {strings.eventDetail.notFound}
          </Text>
        )}
      </View>
    </View>
  );
}
