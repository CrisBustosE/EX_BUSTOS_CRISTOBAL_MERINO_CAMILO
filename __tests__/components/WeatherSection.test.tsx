import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { WeatherSection } from '@/components/weather/WeatherSection';
import { strings } from '@/constants/strings';
import type { Forecast, WeatherState } from '@/domain/types';
import { lightTheme } from '@/theme';

const texts = strings.weatherSection;

const forecast: Forecast = {
  condition: 'clear',
  temperatureC: 24,
  precipitationProbability: 10,
  forecastHour: new Date('2026-12-20T13:00:00Z'),
  // Hora local, para que "Consultado a las" no dependa de la zona horaria.
  fetchedAt: new Date(2026, 11, 19, 14, 5),
};

async function renderSection(state: WeatherState, locationName: string | null = 'Coquimbo, Chile') {
  const onRetry = jest.fn();
  const onAddLocation = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <WeatherSection
        state={state}
        locationName={locationName}
        onRetry={onRetry}
        onAddLocation={onAddLocation}
      />
    </PaperProvider>,
  );
  return { onRetry, onAddLocation };
}

describe('WeatherSection', () => {
  it('loading', async () => {
    await renderSection({ kind: 'loading' });
    expect(screen.getByText(texts.loading)).toBeTruthy();
  });

  it('el contenido es una región viva, para que TalkBack anuncie el resultado', async () => {
    await renderSection({ kind: 'error' });
    let node = screen.getByText(texts.error).parent;
    while (node && node.props.accessibilityLiveRegion !== 'polite') node = node.parent;
    expect(node).not.toBeNull();
  });

  it('success: condición, temperatura, lluvia, ubicación y atribución', async () => {
    await renderSection({ kind: 'success', forecast });
    expect(screen.getByText('Despejado')).toBeTruthy();
    expect(screen.getByText('24 °C')).toBeTruthy();
    expect(screen.getByText('Lluvia: 10 %')).toBeTruthy();
    expect(screen.getByText('Coquimbo, Chile')).toBeTruthy();
    expect(screen.getByText(texts.attribution)).toBeTruthy();
    expect(screen.getByLabelText('Despejado, 24 grados, probabilidad de lluvia 10 %')).toBeTruthy();
  });

  it('offline sin caché', async () => {
    await renderSection({ kind: 'offline', staleForecast: null });
    expect(screen.getByText(texts.offline)).toBeTruthy();
    expect(screen.queryByText(texts.attribution)).toBeNull();
  });

  it('offline con el último pronóstico y la hora de consulta', async () => {
    await renderSection({ kind: 'offline', staleForecast: forecast });
    expect(screen.getByText(texts.offline)).toBeTruthy();
    expect(screen.getByText('Despejado')).toBeTruthy();
    expect(screen.getByText('Consultado a las 14:05')).toBeTruthy();
    expect(screen.getByText(texts.attribution)).toBeTruthy();
  });

  it('error con Reintentar', async () => {
    const { onRetry } = await renderSection({ kind: 'error' });
    expect(screen.getByText(texts.error)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('weather-retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('too_far', async () => {
    await renderSection({ kind: 'too_far' });
    expect(screen.getByText(texts.tooFar)).toBeTruthy();
  });

  it('started', async () => {
    await renderSection({ kind: 'started' });
    expect(screen.getByText(texts.started)).toBeTruthy();
  });

  it('no_location con Añadir ubicación', async () => {
    const { onAddLocation } = await renderSection({ kind: 'no_location' }, null);
    expect(screen.getByText(texts.noLocation)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('weather-add-location'));
    expect(onAddLocation).toHaveBeenCalledTimes(1);
  });
});
