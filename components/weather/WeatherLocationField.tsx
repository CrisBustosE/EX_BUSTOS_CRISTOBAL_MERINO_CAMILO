import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Button, Chip, Dialog, HelperText, Portal, Snackbar, Text } from 'react-native-paper';

import { LocationSearchModal } from '@/components/weather/LocationSearchModal';
import { strings } from '@/constants/strings';
import type { WeatherLocation } from '@/domain/types';
import {
  DeviceLocationError,
  getCurrentLocation,
  getLocationPermission,
  requestLocationPermission,
} from '@/services/deviceLocation';

const texts = strings.weatherLocationField;
const permissionTexts = strings.locationPermission;

type Notice = { message: string; showSettings: boolean };

type Props = {
  value: WeatherLocation | null;
  onChange: (location: WeatherLocation | null) => void;
  error?: string;
};

/**
 * Sección "Ubicación para el clima" del formulario (docs/4_DESIGN.md §7.4): "Usar mi
 * ubicación actual" (GPS), "Buscar comuna o ciudad" y el chip con la ubicación elegida.
 * Antes del diálogo del sistema muestra el `Dialog` explicativo de §7.7, y nunca pide el
 * permiso al abrir el formulario: solo al tocar el botón.
 */
export function WeatherLocationField({ value, onChange, error }: Props) {
  const [explaining, setExplaining] = useState(false);
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const deniedNotice: Notice = { message: texts.denied, showSettings: true };

  async function locate() {
    setLocating(true);
    try {
      onChange(await getCurrentLocation());
    } catch (cause) {
      const disabled = cause instanceof DeviceLocationError && cause.kind === 'services_disabled';
      setNotice({
        message: disabled ? texts.servicesDisabled : texts.unavailable,
        showSettings: false,
      });
    } finally {
      setLocating(false);
    }
  }

  async function pickCurrentLocation() {
    const permission = await getLocationPermission();
    if (permission === 'granted') {
      await locate();
    } else if (permission === 'blocked') {
      setNotice(deniedNotice);
    } else {
      setExplaining(true);
    }
  }

  async function continueToSystemDialog() {
    setExplaining(false);
    const permission = await requestLocationPermission();
    if (permission === 'granted') {
      await locate();
    } else {
      setNotice(deniedNotice);
    }
  }

  return (
    <View style={{ gap: 8, marginTop: 8 }}>
      <Text variant="titleMedium">{texts.title}</Text>
      <Button
        mode="contained-tonal"
        icon="crosshairs-gps"
        onPress={() => void pickCurrentLocation()}
        loading={locating}
        disabled={locating}
        contentStyle={{ minHeight: 48 }}
        testID="location-use-current"
        accessibilityLabel={texts.useCurrent}
      >
        {texts.useCurrent}
      </Button>
      <Button
        mode="contained-tonal"
        icon="magnify"
        onPress={() => setSearching(true)}
        disabled={locating}
        contentStyle={{ minHeight: 48 }}
        testID="location-search-open"
        accessibilityLabel={texts.search}
      >
        {texts.search}
      </Button>
      {value ? (
        <View style={{ flexDirection: 'row' }}>
          <Chip
            icon="map-marker"
            onClose={() => onChange(null)}
            closeIconAccessibilityLabel={texts.remove}
            style={{ minHeight: 48, justifyContent: 'center', flexShrink: 1 }}
            testID="location-chip"
            accessibilityLabel={texts.chipA11y.replace('{name}', value.name)}
          >
            {value.name}
          </Chip>
        </View>
      ) : null}
      {error ? (
        <HelperText type="error" visible accessibilityLiveRegion="polite" testID="location-error">
          {error}
        </HelperText>
      ) : null}

      {searching ? (
        <LocationSearchModal onSelect={onChange} onClose={() => setSearching(false)} />
      ) : null}

      <Portal>
        <Dialog
          visible={explaining}
          onDismiss={() => setExplaining(false)}
          testID="location-permission-dialog"
        >
          <Dialog.Title accessibilityRole="header">{permissionTexts.title}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{permissionTexts.body}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => setExplaining(false)}
              testID="location-permission-not-now"
              accessibilityLabel={permissionTexts.notNow}
            >
              {permissionTexts.notNow}
            </Button>
            <Button
              onPress={() => void continueToSystemDialog()}
              testID="location-permission-continue"
              accessibilityLabel={permissionTexts.continue}
            >
              {permissionTexts.continue}
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Snackbar
          visible={!!notice}
          onDismiss={() => setNotice(null)}
          duration={5000}
          action={
            notice?.showSettings
              ? {
                  label: texts.settings,
                  onPress: () => void Linking.openSettings(),
                  testID: 'location-snackbar-settings',
                  accessibilityLabel: texts.settings,
                }
              : undefined
          }
          testID="location-snackbar"
        >
          {notice?.message ?? ''}
        </Snackbar>
      </Portal>
    </View>
  );
}
