import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Chip, Dialog, List, Portal, Snackbar, Text } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { useNotice } from '@/components/NoticeProvider';
import { strings } from '@/constants/strings';
import type { Event } from '@/domain/types';
import { useCalendarLinks, useExportEvent } from '@/hooks/useCalendarLinks';
import {
  getCalendarPermission,
  listWritableCalendars,
  requestCalendarPermission,
  type WritableCalendar,
} from '@/services/deviceCalendar';

const texts = strings.deviceCalendar;
const permissionTexts = strings.calendarPermission;

type Step = 'idle' | 'explaining' | 'picking' | 'noCalendars';

/**
 * Sección "Añadir a mi calendario" del detalle (docs/4_DESIGN.md §7.3 y §7.7). Sin vínculo:
 * botón que, tras el `Dialog` explicativo del permiso, deja elegir un calendario con escritura
 * y exporta el evento. Con vínculo: chip "Ya está en tu calendario" o "Ya importado"
 * (docs/2_DOMAIN.md §6.2). El permiso solo se pide al tocar el botón.
 */
export function DeviceCalendarSection({ event }: { event: Event }) {
  const showNotice = useNotice();
  const links = useCalendarLinks();
  const exporter = useExportEvent();
  const [step, setStep] = useState<Step>('idle');
  const [calendars, setCalendars] = useState<WritableCalendar[]>([]);
  const [denied, setDenied] = useState(false);

  const link = links.data?.find((l) => l.eventId === event.id);

  async function openPicker() {
    try {
      const writable = await listWritableCalendars();
      setCalendars(writable);
      // Con un solo calendario no hay nada que elegir (docs/5_MVP.md, fase 7).
      if (writable.length === 1) await exportTo(writable[0].id);
      else setStep(writable.length > 1 ? 'picking' : 'noCalendars');
    } catch {
      showNotice(texts.exportError);
    }
  }

  async function start() {
    const permission = await getCalendarPermission();
    if (permission === 'granted') await openPicker();
    else if (permission === 'blocked') setDenied(true);
    else setStep('explaining');
  }

  async function continueToSystemDialog() {
    setStep('idle');
    if ((await requestCalendarPermission()) === 'granted') await openPicker();
    else setDenied(true);
  }

  async function exportTo(calendarId: string) {
    setStep('idle');
    try {
      await exporter.mutateAsync({ calendarId, event });
      showNotice(texts.exported);
    } catch {
      showNotice(texts.exportError);
    }
  }

  if (links.isPending) return null;

  return (
    <View style={{ gap: 8 }}>
      {link ? (
        <View style={{ flexDirection: 'row' }}>
          <Chip
            icon="calendar-check"
            accessibilityRole="text"
            style={{ minHeight: 48, justifyContent: 'center', flexShrink: 1 }}
            testID="calendar-linked-chip"
          >
            {link.origin === 'exported' ? texts.linkedExported : texts.linkedImported}
          </Chip>
        </View>
      ) : (
        <AppButton
          mode="contained-tonal"
          icon="calendar-plus"
          onPress={() => void start()}
          loading={exporter.isPending}
          disabled={exporter.isPending}
          testID="calendar-add"
          accessibilityLabel={texts.add}
        >
          {texts.add}
        </AppButton>
      )}

      <Portal>
        <Dialog
          visible={step === 'explaining'}
          onDismiss={() => setStep('idle')}
          testID="calendar-permission-dialog"
        >
          <Dialog.Title accessibilityRole="header">{permissionTexts.title}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{permissionTexts.body}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <AppButton
              onPress={() => setStep('idle')}
              testID="calendar-permission-not-now"
              accessibilityLabel={permissionTexts.notNow}
            >
              {permissionTexts.notNow}
            </AppButton>
            <AppButton
              onPress={() => void continueToSystemDialog()}
              testID="calendar-permission-continue"
              accessibilityLabel={permissionTexts.continue}
            >
              {permissionTexts.continue}
            </AppButton>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={step === 'picking'}
          onDismiss={() => setStep('idle')}
          testID="calendar-picker-dialog"
        >
          <Dialog.Title accessibilityRole="header">{texts.pickerTitle}</Dialog.Title>
          <Dialog.ScrollArea>
            {calendars.map((c) => (
              <List.Item
                key={c.id}
                title={c.title}
                left={(props) => <List.Icon {...props} icon="calendar" />}
                onPress={() => void exportTo(c.id)}
                style={{ minHeight: 48 }}
                testID={`calendar-option-${c.id}`}
                accessibilityLabel={c.title}
                accessibilityRole="button"
              />
            ))}
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <AppButton
              onPress={() => setStep('idle')}
              testID="calendar-picker-cancel"
              accessibilityLabel={texts.cancel}
            >
              {texts.cancel}
            </AppButton>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={step === 'noCalendars'}
          onDismiss={() => setStep('idle')}
          testID="calendar-none-dialog"
        >
          <Dialog.Content>
            <Text variant="bodyMedium">{texts.noCalendars}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <AppButton
              onPress={() => setStep('idle')}
              testID="calendar-none-close"
              accessibilityLabel={texts.cancel}
            >
              {texts.cancel}
            </AppButton>
            <AppButton
              onPress={() => {
                setStep('idle');
                void Linking.openSettings();
              }}
              testID="calendar-none-settings"
              accessibilityLabel={texts.settings}
            >
              {texts.settings}
            </AppButton>
          </Dialog.Actions>
        </Dialog>

        <Snackbar
          visible={denied}
          onDismiss={() => setDenied(false)}
          duration={5000}
          action={{ label: texts.settings, onPress: () => void Linking.openSettings() }}
          testID="calendar-snackbar"
        >
          {texts.denied}
        </Snackbar>
      </Portal>
    </View>
  );
}
