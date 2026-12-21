import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Card, Icon, Text } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { strings } from '@/constants/strings';
import { formatTime } from '@/domain/dateFormat';
import type { Forecast, WeatherState } from '@/domain/types';
import { weatherConditionDisplay } from '@/domain/weather';
import { useAppTheme } from '@/theme';

const texts = strings.weatherSection;

type ForecastDetailsProps = {
  forecast: Forecast;
  locationName: string | null;
};

function ForecastDetails({ forecast, locationName }: ForecastDetailsProps) {
  const { colors } = useAppTheme();
  const { label, icon } = weatherConditionDisplay(forecast.condition);
  const summary = texts.summaryA11y
    .replace('{condition}', label)
    .replace('{temperature}', String(forecast.temperatureC))
    .replace('{precipitation}', String(forecast.precipitationProbability));

  return (
    <View style={{ gap: 4 }}>
      {/* El resumen se lee como un solo elemento para TalkBack. */}
      <View accessible accessibilityLabel={summary} testID="weather-forecast" style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon source={icon} size={32} color={colors.onSurface} />
          <Text variant="titleMedium" style={{ flex: 1, color: colors.onSurface }}>
            {label}
          </Text>
          <Text
            variant="titleLarge"
            style={{ color: colors.onSurface, fontVariant: ['tabular-nums'] }}
          >
            {texts.temperature.replace('{value}', String(forecast.temperatureC))}
          </Text>
        </View>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {texts.precipitation.replace('{value}', String(forecast.precipitationProbability))}
        </Text>
      </View>
      {locationName ? (
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {locationName}
        </Text>
      ) : null}
      <Text variant="labelMedium" style={{ color: colors.onSurfaceVariant }}>
        {texts.attribution}
      </Text>
    </View>
  );
}

/** Props de `WeatherSection`. */
export type WeatherSectionProps = {
  state: WeatherState;
  /** Nombre de la ubicación para el clima del evento, si tiene. */
  locationName: string | null;
  onRetry: () => void;
  onAddLocation: () => void;
};

/**
 * Tarjeta de clima del detalle del evento. Muestra uno de los 7 estados de
 * `WeatherState` según docs/4_DESIGN.md §7.3. Es solo presentación: el estado lo calcula
 * `useForecast`, así cada estado se puede probar por separado.
 */
export function WeatherSection({
  state,
  locationName,
  onRetry,
  onAddLocation,
}: WeatherSectionProps) {
  const { colors } = useAppTheme();
  const message = (text: string) => (
    <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
      {text}
    </Text>
  );

  let content: ReactNode;
  switch (state.kind) {
    case 'loading':
      content = (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <ActivityIndicator accessibilityLabel={texts.loading} />
          {message(texts.loading)}
        </View>
      );
      break;
    case 'success':
      content = <ForecastDetails forecast={state.forecast} locationName={locationName} />;
      break;
    case 'offline':
      content = (
        <View style={{ gap: 8 }}>
          {message(texts.offline)}
          {state.staleForecast ? (
            <>
              <ForecastDetails forecast={state.staleForecast} locationName={locationName} />
              {message(
                texts.checkedAt.replace('{time}', formatTime(state.staleForecast.fetchedAt)),
              )}
            </>
          ) : null}
        </View>
      );
      break;
    case 'error':
      content = (
        <View style={{ gap: 8, alignItems: 'flex-start' }}>
          {message(texts.error)}
          <AppButton
            mode="text"
            onPress={onRetry}
            testID="weather-retry"
            accessibilityLabel={texts.retryA11y}
          >
            {texts.retry}
          </AppButton>
        </View>
      );
      break;
    case 'too_far':
      content = message(texts.tooFar);
      break;
    case 'started':
      content = message(texts.started);
      break;
    case 'no_location':
      content = (
        <View style={{ gap: 8, alignItems: 'flex-start' }}>
          {message(texts.noLocation)}
          <AppButton
            mode="contained-tonal"
            onPress={onAddLocation}
            testID="weather-add-location"
            accessibilityLabel={texts.addLocationA11y}
          >
            {texts.addLocation}
          </AppButton>
        </View>
      );
      break;
  }

  return (
    <Card mode="outlined" testID={`weather-section-${state.kind}`}>
      <Card.Title title={texts.title} titleVariant="titleMedium" />
      {/* Región viva: TalkBack anuncia cuando el clima termina de cargar o falla (docs/4_DESIGN.md §9). */}
      <Card.Content>
        <View accessibilityLiveRegion="polite">{content}</View>
      </Card.Content>
    </Card>
  );
}
