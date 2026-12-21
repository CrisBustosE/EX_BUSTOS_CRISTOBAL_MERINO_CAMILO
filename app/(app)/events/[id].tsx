import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Appbar, Dialog, Portal, Text } from 'react-native-paper';
import { AppbarTitle } from '@/components/AppbarTitle';
import { AppButton } from '@/components/AppButton';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { EventLoadState } from '@/components/events/EventLoadState';
import { DeviceCalendarSection } from '@/components/events/DeviceCalendarSection';
import { StatusChip } from '@/components/events/StatusChip';
import { StatusSection } from '@/components/events/StatusSection';
import { withSyncNotice } from '@/components/events/syncNotice';
import { EventWeather } from '@/components/weather/EventWeather';
import { useNotice } from '@/components/NoticeProvider';
import { strings } from '@/constants/strings';
import { formatEventRange } from '@/domain/dateFormat';
import type { EventStatus } from '@/domain/types';
import { useDeleteEvent, useEvent, useSetEventStatus } from '@/hooks/useEvents';
import { useNow } from '@/hooks/useNow';
import type { SyncResult } from '@/services/calendarSync';
import { OfflineError } from '@/services/events';
import { touchTarget, useAppTheme } from '@/theme';

const texts = strings.eventDetail;

/** Detalle del evento (docs/4_DESIGN.md §7.3). */
export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const router = useRouter();
  const showNotice = useNotice();
  const query = useEvent(id);
  const remove = useDeleteEvent(id);
  const setStatus = useSetEventStatus(id);
  const now = useNow(query.data?.startsAt);
  const [confirming, setConfirming] = useState(false);
  const event = query.data;

  if (!event) return <EventLoadState query={query} />;

  async function confirmDelete() {
    setConfirming(false);
    let sync: SyncResult;
    try {
      sync = await remove.mutateAsync();
    } catch (error) {
      showNotice(
        error instanceof OfflineError
          ? strings.eventErrors.offlineDelete
          : strings.eventErrors.unknown,
      );
      return;
    }
    router.back();
    showNotice(withSyncNotice(texts.deleted, sync, strings.deviceCalendar.unlinkFailed));
  }

  async function changeStatus(status: EventStatus) {
    try {
      const sync = await setStatus.mutateAsync(status);
      const notice = withSyncNotice('', sync);
      if (notice) showNotice(notice);
    } catch (error) {
      showNotice(
        error instanceof OfflineError
          ? strings.eventErrors.offlineStatus
          : strings.eventErrors.unknown,
      );
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Appbar.Header>
        <Appbar.BackAction
          style={touchTarget}
          onPress={() => router.back()}
          testID="event-back"
          accessibilityLabel={texts.back}
        />
        <AppbarTitle title={texts.title} />
        <Appbar.Action
          icon="pencil"
          style={touchTarget}
          onPress={() => router.push(`/events/${id}/edit`)}
          testID="event-edit"
          accessibilityLabel={texts.edit}
        />
        <Appbar.Action
          icon="trash-can-outline"
          style={touchTarget}
          onPress={() => setConfirming(true)}
          testID="event-delete"
          accessibilityLabel={texts.delete}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text variant="headlineSmall" accessibilityRole="header" testID="event-detail-title">
          {event.title}
        </Text>
        <StatusChip status={event.status} />

        <InfoRow icon="clock-outline" text={formatEventRange(event)} testID="event-detail-range" />
        {event.place && (
          <InfoRow icon="map-marker-outline" text={event.place} testID="event-detail-place" />
        )}
        {event.description && (
          <Text variant="bodyLarge" testID="event-detail-description">
            {event.description}
          </Text>
        )}

        <StatusSection event={event} now={now} onSelect={(s) => void changeStatus(s)} />
        <EventWeather event={event} onAddLocation={() => router.push(`/events/${id}/edit`)} />
        <DeviceCalendarSection event={event} />
      </ScrollView>

      <Portal>
        <Dialog visible={confirming} onDismiss={() => setConfirming(false)} testID="delete-dialog">
          <Dialog.Title accessibilityRole="header">{texts.deleteTitle}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{texts.deleteBody}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <AppButton
              onPress={() => setConfirming(false)}
              testID="delete-cancel"
              accessibilityLabel={texts.cancel}
            >
              {texts.cancel}
            </AppButton>
            <AppButton
              textColor={colors.error}
              onPress={() => void confirmDelete()}
              testID="delete-confirm"
              accessibilityLabel={texts.deleteConfirm}
            >
              {texts.deleteConfirm}
            </AppButton>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

function InfoRow({
  icon,
  text,
  testID,
}: {
  icon: 'clock-outline' | 'map-marker-outline';
  text: string;
  testID: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.onSurfaceVariant} />
      <Text variant="bodyMedium" style={{ flex: 1 }} testID={testID}>
        {text}
      </Text>
    </View>
  );
}
