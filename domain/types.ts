// Tipos del dominio (docs/2_DOMAIN.md §3–§5). Los instantes son `Date` dentro de la app;
// la conversión a texto ISO UTC ocurre solo al guardar o enviar (services/).

/** Estados de asistencia de un evento. Ver docs/2_DOMAIN.md §5.1. */
export const EVENT_STATUSES = ['pending', 'going', 'attended', 'missed', 'cancelled'] as const;

/** Estado de asistencia de un evento. */
export type EventStatus = (typeof EVENT_STATUSES)[number];

/** Minutos de anticipación permitidos para un recordatorio. Ver docs/2_DOMAIN.md §5.2. */
export const REMINDER_OFFSETS = [15, 60, 1440] as const;

/** Anticipación de un recordatorio, en minutos. */
export type ReminderOffset = (typeof REMINDER_OFFSETS)[number];

/** Coordenadas con nombre para consultar el pronóstico. Ver docs/2_DOMAIN.md §4.1. */
export type WeatherLocation = {
  name: string;
  latitude: number;
  longitude: number;
};

/** Evento personal de un usuario (raíz de agregado). Ver docs/2_DOMAIN.md §3.2. */
export type Event = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
  place: string | null;
  weatherLocation: WeatherLocation | null;
  status: EventStatus;
  reminderOffset: ReminderOffset | null;
  createdAt: Date;
};

/** Columnas mínimas de un evento para la lista del calendario (no incluye descripción ni clima). */
export type EventSummary = Pick<Event, 'id' | 'title' | 'startsAt' | 'endsAt' | 'place' | 'status'>;

/** Datos editables de un evento: lo que produce el formulario ya validado. */
export type EventInput = Pick<
  Event,
  'title' | 'description' | 'startsAt' | 'endsAt' | 'place' | 'weatherLocation'
>;

/** Grupos de códigos de clima WMO que muestra la app. Ver docs/2_DOMAIN.md §4.2. */
export type WeatherCondition =
  | 'clear'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'showers'
  | 'thunderstorm'
  | 'unknown';

/** Clima en la ubicación del evento a su hora de inicio. Ver docs/2_DOMAIN.md §4.2. */
export type Forecast = {
  condition: WeatherCondition;
  temperatureC: number;
  precipitationProbability: number;
  forecastHour: Date;
  fetchedAt: Date;
};

/** Lo que muestra la sección de clima del detalle. Ver docs/2_DOMAIN.md §6.4. */
export type WeatherState =
  | { kind: 'no_location' }
  | { kind: 'started' }
  | { kind: 'too_far' }
  | { kind: 'loading' }
  | { kind: 'success'; forecast: Forecast }
  | { kind: 'offline'; staleForecast: Forecast | null }
  | { kind: 'error' };

/** Comuna o ciudad devuelta por la Geocoding API de Open-Meteo. Ver docs/2_DOMAIN.md §4.3. */
export type GeocodingResult = {
  name: string;
  admin1?: string | null;
  country: string;
  latitude: number;
  longitude: number;
};

/** Origen de un vínculo con el calendario del dispositivo. Ver docs/2_DOMAIN.md §5.3. */
export type LinkOrigin = 'exported' | 'imported';

/** Vínculo local entre un evento y el calendario del dispositivo. Ver docs/2_DOMAIN.md §3.3. */
export type CalendarLink = {
  eventId: string;
  deviceEventId: string;
  calendarId: string;
  origin: LinkOrigin;
  linkedAt: Date;
};

/** Recordatorio local programado (opcional). Ver docs/2_DOMAIN.md §3.4. */
export type ReminderSchedule = {
  eventId: string;
  notificationId: string;
  fireAt: Date;
};
