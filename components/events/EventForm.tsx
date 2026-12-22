import { zodResolver } from '@hookform/resolvers/zod';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { usePreventRemove, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Appbar, Dialog, HelperText, Portal, Snackbar, Text } from 'react-native-paper';
import { AppbarTitle } from '@/components/AppbarTitle';
import { AppButton } from '@/components/AppButton';
import { AppTextInput } from '@/components/AppTextInput';
import { addMilliseconds, differenceInMilliseconds, set } from 'date-fns';

import { WeatherLocationField } from '@/components/weather/WeatherLocationField';
import { strings } from '@/constants/strings';
import { formatLongDate, formatShortDate, formatTime } from '@/domain/dateFormat';
import { eventFormSchema, type EventFormValues } from '@/domain/eventSchema';
import type { EventInput } from '@/domain/types';
import { OfflineError } from '@/services/events';
import { touchTarget, useAppTheme } from '@/theme';

const texts = strings.eventForm;

type Props = {
  heading: string;
  initialValues: EventFormValues;
  /** Guarda el evento. Debe lanzar el error si falla; al resolver, el formulario se cierra. */
  onSubmit: (input: EventInput) => Promise<void>;
};

/**
 * Formulario de nuevo y editar evento (docs/4_DESIGN.md §7.4). Valida con el esquema Zod de
 * docs/2_DOMAIN.md §3.2 (React Hook Form); si guardar falla, conserva lo escrito y avisa.
 */
export function EventForm({ heading, initialValues, onSubmit }: Props) {
  const { colors } = useAppTheme();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EventFormValues, unknown, EventInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: initialValues,
    mode: 'onTouched',
  });
  const [failure, setFailure] = useState<'offline' | 'unknown' | null>(null);

  // Salir con cambios sin guardar pide confirmación; cubre la ✕, Atrás y el gesto del sistema.
  const [allowLeave, setAllowLeave] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const disablePrevention = usePreventRemove(isDirty && !allowLeave, ({ repeat }) =>
    setPendingLeave(() => repeat),
  );

  const startsAt = useWatch({ control, name: 'startsAt' });
  const endsAt = useWatch({ control, name: 'endsAt' });

  const onValid = handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      setFailure(error instanceof OfflineError ? 'offline' : 'unknown');
      return;
    }
    setAllowLeave(true);
    disablePrevention();
    router.back();
  });

  // Mover el inicio arrastra el término para conservar la duración (docs/4_DESIGN.md §7.4).
  function changeStart(next: Date) {
    const duration = differenceInMilliseconds(getValues('endsAt'), getValues('startsAt'));
    setValue('startsAt', next, { shouldDirty: true });
    setValue('endsAt', addMilliseconds(next, duration), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }
  function changeEnd(next: Date) {
    setValue('endsAt', next, { shouldDirty: true, shouldValidate: true });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <Appbar.Header>
        <Appbar.Action
          icon="close"
          style={touchTarget}
          onPress={() => router.back()}
          testID="event-form-close"
          accessibilityLabel={texts.close}
        />
        <AppbarTitle title={heading} />
      </Appbar.Header>

      {/* Con edge-to-edge, `adjustResize` no encoge la vista: sin el relleno, el teclado tapa
          campos y botones sin poder desplazarse hasta ellos (docs/4_DESIGN.md §9). */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 4 }}
        >
          <Controller
            control={control}
            name="title"
            render={({ field }) => (
              <>
                <AppTextInput
                  mode="outlined"
                  label={`${texts.titleField} *`}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={!!errors.title}
                  testID="event-title"
                  hint={`${texts.titleField}, ${texts.required}`}
                />
                <FieldHelper
                  error={errors.title?.message}
                  count={field.value.length}
                  max={100}
                  testID="event-title"
                />
              </>
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <>
                <AppTextInput
                  mode="outlined"
                  label={texts.descriptionField}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  multiline
                  numberOfLines={3}
                  error={!!errors.description}
                  testID="event-description"
                  hint={texts.descriptionField}
                />
                <FieldHelper
                  error={errors.description?.message}
                  count={field.value.length}
                  max={1000}
                  testID="event-description"
                />
              </>
            )}
          />

          <Text variant="titleMedium" style={{ marginTop: 8 }}>
            {texts.start}
          </Text>
          <DateTimeRow
            value={startsAt}
            dateLabel={texts.startDate}
            timeLabel={texts.startTime}
            testID="event-start"
            onChange={changeStart}
          />

          <Text variant="titleMedium" style={{ marginTop: 8 }}>
            {texts.end}
          </Text>
          <DateTimeRow
            value={endsAt}
            dateLabel={texts.endDate}
            timeLabel={texts.endTime}
            testID="event-end"
            onChange={changeEnd}
          />
          <FieldHelper error={errors.endsAt?.message} testID="event-end" />

          <Controller
            control={control}
            name="place"
            render={({ field }) => (
              <>
                <AppTextInput
                  mode="outlined"
                  label={texts.placeField}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={!!errors.place}
                  testID="event-place"
                  hint={texts.placeField}
                />
                <FieldHelper error={errors.place?.message} testID="event-place" />
              </>
            )}
          />

          <Controller
            control={control}
            name="weatherLocation"
            render={({ field }) => (
              <WeatherLocationField
                value={field.value}
                onChange={field.onChange}
                error={errors.weatherLocation?.message}
              />
            )}
          />

          {/* Al final del scroll y sin pie fijo: el teclado no tapa el botón (§7.4). */}
          <AppButton
            mode="contained"
            onPress={() => void onValid()}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={{ marginTop: 16 }}
            testID="event-save"
            accessibilityLabel={texts.save}
          >
            {texts.save}
          </AppButton>
        </ScrollView>
      </KeyboardAvoidingView>

      <Portal>
        <Dialog
          visible={!!pendingLeave}
          onDismiss={() => setPendingLeave(null)}
          testID="discard-dialog"
        >
          <Dialog.Title accessibilityRole="header">{texts.discardTitle}</Dialog.Title>
          <Dialog.Actions>
            <AppButton
              onPress={() => setPendingLeave(null)}
              testID="discard-keep"
              accessibilityLabel={texts.keepEditing}
            >
              {texts.keepEditing}
            </AppButton>
            <AppButton
              onPress={() => {
                const repeat = pendingLeave;
                setPendingLeave(null);
                setAllowLeave(true);
                repeat?.();
              }}
              testID="discard-confirm"
              accessibilityLabel={texts.discard}
            >
              {texts.discard}
            </AppButton>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={!!failure}
        onDismiss={() => setFailure(null)}
        duration={5000}
        testID="event-snackbar"
      >
        {failure === 'offline' ? strings.eventErrors.offlineSave : strings.eventErrors.unknown}
      </Snackbar>
    </SafeAreaView>
  );
}

// Error del campo (anunciado a TalkBack, docs/4_DESIGN.md §9) y, si aplica, contador de caracteres.
function FieldHelper({
  error,
  count,
  max,
  testID,
}: {
  error?: string;
  count?: number;
  max?: number;
  testID: string;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <HelperText
        type="error"
        visible={!!error}
        accessibilityLiveRegion="polite"
        style={{ flex: 1 }}
        testID={`${testID}-error`}
      >
        {error}
      </HelperText>
      {max !== undefined && (
        <HelperText type="info" testID={`${testID}-counter`}>
          {`${count}/${max}`}
        </HelperText>
      )}
    </View>
  );
}

// Dos botones (fecha y hora) que abren los selectores nativos de Android.
function DateTimeRow({
  value,
  dateLabel,
  timeLabel,
  testID,
  onChange,
}: {
  value: Date;
  dateLabel: string;
  timeLabel: string;
  testID: string;
  onChange: (next: Date) => void;
}) {
  function pick(mode: 'date' | 'time') {
    DateTimePickerAndroid.open({
      value,
      mode,
      is24Hour: true,
      onValueChange: (_event, picked) =>
        onChange(
          mode === 'date'
            ? set(value, {
                year: picked.getFullYear(),
                month: picked.getMonth(),
                date: picked.getDate(),
              })
            : set(value, { hours: picked.getHours(), minutes: picked.getMinutes() }),
        ),
    });
  }

  const date = formatLongDate(value);
  const time = formatTime(value);
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <AppButton
        mode="outlined"
        onPress={() => pick('date')}
        style={{ flex: 1 }}
        testID={`${testID}-date`}
        accessibilityLabel={`${dateLabel}: ${date}. ${texts.tapToChange}`}
      >
        {formatShortDate(value)}
      </AppButton>
      <AppButton
        mode="outlined"
        onPress={() => pick('time')}
        testID={`${testID}-time`}
        accessibilityLabel={`${timeLabel}: ${time}. ${texts.tapToChange}`}
      >
        {time}
      </AppButton>
    </View>
  );
}
