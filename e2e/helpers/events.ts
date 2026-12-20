import { expect } from '@wdio/globals';

import { deviceDate, hideKeyboardIfShown } from './device';
import { byLabelStartingWith, byTestId, byText, scrollToTestId } from './selectors';

/**
 * Día de mañana en el emulador, como `YYYY-MM-DD`, y si cae en el mes siguiente. Los eventos
 * de prueba se crean mañana: así la hora por defecto es siempre 09:00, aunque la prueba corra
 * de noche (hoy, después de las 23:00, la próxima hora en punto ya sería mañana).
 */
export function tomorrow(): { date: string; nextMonth: boolean } {
  const [year, month, day] = deviceDate().split('-').map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return { date: next.toISOString().slice(0, 10), nextMonth: next.getUTCMonth() !== month - 1 };
}

/** Selecciona un día en el calendario, pasando al mes siguiente si hace falta. */
export async function selectDay(day: { date: string; nextMonth: boolean }): Promise<void> {
  if (day.nextMonth) await byTestId('calendar-next-month').click();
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
