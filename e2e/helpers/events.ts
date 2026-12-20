import { expect } from '@wdio/globals';

import { deviceDate, hideKeyboardIfShown } from './device';
import { byLabelStartingWith, byTestId, byText, scrollToTestId } from './selectors';

/** Un día del emulador, como `YYYY-MM-DD`, y cuántos meses hay que moverse en el calendario. */
export type DeviceDay = { date: string; monthDelta: number };

/** El día que está `offset` días después (o antes, si es negativo) de hoy en el emulador. */
export function deviceDay(offset: number): DeviceDay {
  const [year, month, day] = deviceDate().split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1, day + offset));
  const monthDelta = (target.getUTCFullYear() - year) * 12 + (target.getUTCMonth() - (month - 1));
  return { date: target.toISOString().slice(0, 10), monthDelta };
}

/**
 * Mañana en el emulador. Los eventos de prueba se crean mañana: así la hora por defecto es
 * siempre 09:00, aunque la prueba corra de noche (hoy, después de las 23:00, la próxima hora
 * en punto ya sería mañana).
 */
export const tomorrow = (): DeviceDay => deviceDay(1);

/** Selecciona un día en el calendario, cambiando de mes si hace falta. */
export async function selectDay(day: DeviceDay): Promise<void> {
  for (let i = 0; i < Math.abs(day.monthDelta); i += 1) {
    await byTestId(day.monthDelta > 0 ? 'calendar-next-month' : 'calendar-prev-month').click();
  }
  await byTestId(`calendar-day-${day.date}`).click();
}

/** La tarjeta del evento en la lista del día (su etiqueta accesible empieza con el título). */
export const eventCard = (title: string) => byLabelStartingWith(`${title},`);

/** Pulsa "Guardar evento", que está al final del formulario. */
export async function saveEvent(): Promise<void> {
  await hideKeyboardIfShown();
  await scrollToTestId('event-save');
  await byTestId('event-save').click();
}

/** Desde el calendario, crea un evento en el día ya seleccionado y espera volver a la lista. */
export async function createEvent(title: string, place: string): Promise<void> {
  await byTestId('fab-new-event').click();
  await byTestId('event-title').setValue(title);
  await byTestId('event-place').setValue(place);
  await saveEvent();
  await expect(byText('Evento creado')).toBeDisplayed();
  await expect(eventCard(title)).toBeDisplayed();
}
