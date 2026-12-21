import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { addDays, endOfDay, startOfDay } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, SectionList, useWindowDimensions, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Checkbox,
  Chip,
  Dialog,
  Portal,
  Text,
} from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { useNotice } from '@/components/NoticeProvider';
import { strings } from '@/constants/strings';
import {
  formatDayHeading,
  formatLongDate,
  formatShortDate,
  formatTime,
  isAllDay,
} from '@/domain/dateFormat';
import { groupEventsByDay } from '@/domain/eventGrouping';
import { findCoveringLink } from '@/domain/importMapping';
import { useCalendarLinks } from '@/hooks/useCalendarLinks';
import { useDeviceEvents, useImportEvents } from '@/hooks/useDeviceImport';
import { OfflineError } from '@/services/events';
import {
  getCalendarPermission,
  requestCalendarPermission,
  type CalendarPermission,
  type DeviceEvent,
} from '@/services/deviceCalendar';
import { touchTarget, useAppTheme } from '@/theme';

const texts = strings.importScreen;
const permissionTexts = strings.calendarPermission;

const plural = (count: number, one: string, many: string) =>
  count === 1 ? one : many.replace('{count}', String(count));

/**
 * Importar del calendario (docs/4_DESIGN.md §7.6): rango de fechas (hoy a 30 días), eventos del
 * dispositivo agrupados por día con casilla, filas ya vinculadas deshabilitadas y botón
 * "Importar N eventos". El permiso se pide con el `Dialog` previo de §7.7 al abrir la pantalla.
 */
export default function ImportScreen() {
  const { colors } = useAppTheme();
  // Con la fuente al 200 % los títulos y las fechas se cortan (docs/4_DESIGN.md §9): el título
  // admite dos líneas y los botones de fecha pasan a una columna.
  const largeFont = useWindowDimensions().fontScale > 1.3;
  const router = useRouter();
  const showNotice = useNotice();
  const [permission, setPermission] = useState<CalendarPermission | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [from, setFrom] = useState(() => startOfDay(new Date()));
  const [to, setTo] = useState(() => endOfDay(addDays(new Date(), 30)));
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const links = useCalendarLinks();
  const events = useDeviceEvents(from, to, permission === 'granted');
  const importer = useImportEvents();

  useEffect(() => {
    void getCalendarPermission().then((p) => {
      setPermission(p);
      setExplaining(p === 'undetermined' || p === 'denied');
    });
  }, []);

  async function continueToSystemDialog() {
    setExplaining(false);
    setPermission(await requestCalendarPermission());
  }

  const sections = useMemo(() => {
    const groups = groupEventsByDay(events.data ?? []);
    return [...groups.entries()].map(([key, data]) => ({
      key,
      title: formatDayHeading(data[0].startsAt),
      data,
    }));
  }, [events.data]);

  const linkOf = (e: DeviceEvent) => findCoveringLink(links.data ?? [], e.deviceEventId);
  // Solo cuentan las filas visibles y libres: al cambiar el rango, la selección previa se descarta.
  const chosen = (events.data ?? []).filter((e) => selected.has(e.deviceEventId) && !linkOf(e));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  async function runImport() {
    try {
      const count = await importer.mutateAsync(chosen);
      setSelected(new Set());
      showNotice(plural(count, texts.importedOne, texts.importedN));
    } catch (error) {
      showNotice(
        error instanceof OfflineError ? strings.eventErrors.offlineSave : texts.importError,
      );
    }
  }

  function pick(which: 'from' | 'to') {
    const value = which === 'from' ? from : to;
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      onValueChange: (_event, picked) => {
        if (which === 'from') {
          const next = startOfDay(picked);
          setFrom(next);
          if (next > to) setTo(endOfDay(picked));
        } else {
          const next = endOfDay(picked);
          setTo(next);
          if (next < from) setFrom(startOfDay(picked));
        }
        setSelected(new Set());
      },
    });
  }

  const noAccess = permission === 'blocked' || permission === 'denied';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Appbar.Header style={{ height: 'auto', minHeight: 64 }}>
        <Appbar.BackAction
          style={touchTarget}
          onPress={() => router.back()}
          testID="import-back"
          accessibilityLabel={texts.back}
        />
        <Appbar.Content
          title={
            <Text variant="titleLarge" accessibilityRole="header" numberOfLines={2}>
              {texts.title}
            </Text>
          }
        />
      </Appbar.Header>

      <View
        style={{
          flexDirection: largeFont ? 'column' : 'row',
          gap: 8,
          paddingHorizontal: 16,
          paddingBottom: 8,
        }}
      >
        {(['from', 'to'] as const).map((which) => {
          const date = which === 'from' ? from : to;
          const label = which === 'from' ? texts.from : texts.to;
          return (
            <AppButton
              key={which}
              mode="outlined"
              icon="calendar"
              style={largeFont ? undefined : { flex: 1 }}
              onPress={() => pick(which)}
              disabled={permission !== 'granted'}
              testID={`import-${which}`}
              accessibilityLabel={`${label}: ${formatLongDate(date)}`}
            >
              {`${label} ${formatShortDate(date)}`}
            </AppButton>
          );
        })}
      </View>

      {noAccess ? (
        <Message
          text={texts.noAccess}
          action={texts.settings}
          onAction={() => void Linking.openSettings()}
        />
      ) : events.isError ? (
        <Message
          text={texts.loadError}
          action={texts.retry}
          onAction={() => void events.refetch()}
        />
      ) : permission !== 'granted' || events.isPending ? (
        <View style={{ flex: 1, padding: 24, alignItems: 'center' }}>
          {permission === 'granted' && <ActivityIndicator testID="import-loading" />}
        </View>
      ) : sections.length === 0 ? (
        <Message text={texts.empty} testID="import-empty" />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(e) => e.deviceEventId}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          renderSectionHeader={({ section }) => (
            <Text
              variant="titleMedium"
              accessibilityRole="header"
              style={{ paddingTop: 12, paddingBottom: 4, backgroundColor: colors.background }}
            >
              {section.title}
            </Text>
          )}
          renderItem={({ item }) => (
            <Row
              event={item}
              linkText={
                linkOf(item)?.origin === 'exported'
                  ? strings.deviceCalendar.linkedExported
                  : linkOf(item)
                    ? strings.deviceCalendar.linkedImported
                    : null
              }
              checked={selected.has(item.deviceEventId)}
              onToggle={() => toggle(item.deviceEventId)}
            />
          )}
          stickySectionHeadersEnabled
        />
      )}

      <View style={{ padding: 16 }}>
        <AppButton
          mode="contained"
          onPress={() => void runImport()}
          disabled={chosen.length === 0 || importer.isPending}
          loading={importer.isPending}
          testID="import-submit"
          accessibilityLabel={plural(chosen.length, texts.importOne, texts.importN)}
        >
          {plural(chosen.length, texts.importOne, texts.importN)}
        </AppButton>
      </View>

      <Portal>
        <Dialog
          visible={explaining}
          onDismiss={() => router.back()}
          testID="import-permission-dialog"
        >
          <Dialog.Title accessibilityRole="header">{permissionTexts.title}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{permissionTexts.body}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <AppButton
              onPress={() => router.back()}
              testID="import-permission-not-now"
              accessibilityLabel={permissionTexts.notNow}
            >
              {permissionTexts.notNow}
            </AppButton>
            <AppButton
              onPress={() => void continueToSystemDialog()}
              testID="import-permission-continue"
              accessibilityLabel={permissionTexts.continue}
            >
              {permissionTexts.continue}
            </AppButton>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

function Message({
  text,
  action,
  onAction,
  testID,
}: {
  text: string;
  action?: string;
  onAction?: () => void;
  testID?: string;
}) {
  return (
    <View style={{ flex: 1, padding: 24, alignItems: 'center', gap: 8 }}>
      <Text variant="bodyLarge" style={{ textAlign: 'center' }} testID={testID}>
        {text}
      </Text>
      {action && onAction ? (
        <AppButton mode="contained-tonal" onPress={onAction} testID="import-message-action">
          {action}
        </AppButton>
      ) : null}
    </View>
  );
}

/** Fila de un evento del dispositivo: casilla, título, hora y calendario; deshabilitada si ya está vinculado. */
function Row({
  event,
  linkText,
  checked,
  onToggle,
}: {
  event: DeviceEvent;
  linkText: string | null;
  checked: boolean;
  onToggle: () => void;
}) {
  const { colors } = useAppTheme();
  const disabled = linkText !== null;
  const time = isAllDay(event)
    ? strings.dateFormat.allDay
    : `${formatTime(event.startsAt)}–${formatTime(event.endsAt)}`;
  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={texts.rowA11y
        .replace('{title}', event.title)
        .replace('{time}', time)
        .replace('{calendar}', event.calendarTitle)}
      testID={`import-row-${event.deviceEventId}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        minHeight: 56,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      {/* El Pressable ya expone el rol checkbox; ocultar el interno evita un segundo foco en TalkBack. */}
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Checkbox status={checked ? 'checked' : 'unchecked'} disabled={disabled} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyLarge">{event.title}</Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {`${time} · ${event.calendarTitle}`}
        </Text>
      </View>
      {linkText ? (
        <Chip compact accessibilityRole="text">
          {linkText}
        </Chip>
      ) : null}
    </Pressable>
  );
}
