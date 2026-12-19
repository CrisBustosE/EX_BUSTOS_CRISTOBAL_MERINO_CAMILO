import { addDays, format, isSameDay, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

import { strings } from '@/constants/strings';
import type { Event, EventSummary } from '@/domain/types';

// Todas las funciones formatean en la zona horaria local del dispositivo: los instantes se
// guardan en UTC y se muestran en hora local (docs/2_DOMAIN.md §3.2). Horas siempre en
// formato 24 h (docs/4_DESIGN.md §3).

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Hora en formato 24 h: `"09:00"`. */
export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

/** Fecha corta con día de la semana: `"Jue 17 dic"`. */
export function formatShortDate(date: Date): string {
  return capitalize(format(date, 'EEE d MMM', { locale: es }));
}

/** Fecha larga en minúsculas, para etiquetas de accesibilidad: `"jueves 17 de diciembre"`. */
export function formatLongDate(date: Date): string {
  return format(date, "EEEE d 'de' MMMM", { locale: es });
}

/** Encabezado del día en el calendario: `"Jueves 17 de diciembre"`. */
export function formatDayHeading(date: Date): string {
  return capitalize(formatLongDate(date));
}

/**
 * Indica si el evento es de día completo: empieza al inicio de un día local y termina al
 * inicio del día siguiente. Se compara con el inicio del día siguiente y no con 24 h
 * exactas, porque los días de cambio de horario duran 23 o 25 h (en Chile, además, ese día
 * empieza a la 01:00). Ver docs/2_DOMAIN.md §6.2.
 */
export function isAllDay(event: Pick<Event, 'startsAt' | 'endsAt'>): boolean {
  const start = event.startsAt;
  return (
    start.getTime() === startOfDay(start).getTime() &&
    event.endsAt.getTime() === startOfDay(addDays(start, 1)).getTime()
  );
}

/** Hora del riel horario del calendario: `"09:00"` o `"Todo el día"` (docs/4_DESIGN.md §7.2). */
export function formatRailTime(event: Pick<Event, 'startsAt' | 'endsAt'>): string {
  return isAllDay(event) ? strings.dateFormat.allDay : formatTime(event.startsAt);
}

/**
 * Etiqueta accesible de la tarjeta de la lista (docs/4_DESIGN.md §7.2):
 * `"Clase de cálculo, 09:00 a 10:30, Sala 204, estado Asistí"`. Sin lugar se omite ese tramo.
 */
export function eventCardLabel(event: EventSummary): string {
  const time = isAllDay(event)
    ? strings.dateFormat.allDay.toLowerCase()
    : `${formatTime(event.startsAt)} a ${formatTime(event.endsAt)}`;
  const parts = [event.title, time, event.place, `estado ${strings.eventStatus[event.status]}`];
  return parts.filter(Boolean).join(', ');
}

/** Anuncio de un día del calendario: `"17 de diciembre, 2 eventos"` (docs/4_DESIGN.md §7.2). */
export function dayAnnouncement(date: Date, count: number): string {
  const day = format(date, "d 'de' MMMM", { locale: es });
  if (count === 0) return day;
  return `${day}, ${count === 1 ? '1 evento' : `${count} eventos`}`;
}

/**
 * Fecha de inicio por defecto de un evento nuevo en el día elegido: las 09:00, o la próxima
 * hora en punto si ese día es hoy y las 09:00 ya pasaron.
 */
export function defaultStart(day: Date, now: Date): Date {
  const nineAm = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9);
  if (!isSameDay(day, now) || nineAm.getTime() > now.getTime()) return nineAm;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), now.getHours() + 1);
}

/**
 * Fecha y hora completas del evento para el detalle (docs/4_DESIGN.md §7.3):
 * - mismo día: `"Jue 17 dic · 09:00–10:30"`
 * - varios días: `"Jue 17 dic, 09:00 – Sáb 19 dic, 18:00"`
 * - día completo: `"Jue 17 dic · Todo el día"`
 */
export function formatEventRange(event: Pick<Event, 'startsAt' | 'endsAt'>): string {
  const { startsAt, endsAt } = event;
  if (isAllDay(event)) {
    return `${formatShortDate(startsAt)} · ${strings.dateFormat.allDay}`;
  }
  if (isSameDay(startsAt, endsAt)) {
    return `${formatShortDate(startsAt)} · ${formatTime(startsAt)}–${formatTime(endsAt)}`;
  }
  return `${formatShortDate(startsAt)}, ${formatTime(startsAt)} – ${formatShortDate(endsAt)}, ${formatTime(endsAt)}`;
}
