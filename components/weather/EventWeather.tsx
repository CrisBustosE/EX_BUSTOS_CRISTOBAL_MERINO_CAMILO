import { WeatherSection } from '@/components/weather/WeatherSection';
import type { Event } from '@/domain/types';
import { useForecast } from '@/hooks/useForecast';

type Props = {
  event: Pick<Event, 'startsAt' | 'weatherLocation'>;
  /** "Añadir ubicación": abre la edición del evento (docs/4_DESIGN.md §7.3). */
  onAddLocation: () => void;
};

/**
 * Sección de clima del detalle: une `useForecast` con `WeatherSection`. Es un componente
 * aparte para que el hook se llame solo cuando el evento ya cargó.
 */
export function EventWeather({ event, onAddLocation }: Props) {
  const { state, retry } = useForecast(event);
  return (
    <WeatherSection
      state={state}
      locationName={event.weatherLocation?.name ?? null}
      onRetry={retry}
      onAddLocation={onAddLocation}
    />
  );
}
