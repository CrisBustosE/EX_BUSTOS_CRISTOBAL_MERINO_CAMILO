import { $$, driver, expect } from '@wdio/globals';

import { credentials } from '../config';
import { resetApp } from '../helpers/app';
import { expectCalendarScreen, register, uniqueEmail } from '../helpers/auth';
import { SEEDED, deviceEventTitles, seedCalendar } from '../helpers/calendar';
import { allowSystemPermission } from '../helpers/device';
import { createEvent, eventCard, selectDay, tomorrow } from '../helpers/events';
import { byLabelStartingWith, byTestId, byText } from '../helpers/selectors';

// Flujo 4 de docs/3_STACK.md §6.2: exportar un evento al calendario del dispositivo y
// verificarlo, e importar sin duplicados. Las reglas de vínculos las prueba Jest; aquí solo se
// comprueba el flujo completo, contra un calendario LOCAL creado por `seedCalendar` y el
// proveedor real de Android (`adb shell content query`), sin cuenta de Google.
describe('Flujo 4 · Calendario del dispositivo', () => {
  const title = `E2E Calendario ${Date.now()}`;
  const $$text = (text: string) => $$(`android=new UiSelector().text("${text}")`);

  before(async () => {
    seedCalendar();
    await resetApp();
    await register(uniqueEmail(), credentials.password());
    await expectCalendarScreen();
    await selectDay(tomorrow());
    await createEvent(title, 'Sala E2E');
  });

  it('exporta el evento con el diálogo real de permiso y lo deja en el calendario', async () => {
    await eventCard(title).click();
    await byTestId('calendar-add').click();
    await byTestId('calendar-permission-continue').click();
    await allowSystemPermission();

    // Un solo calendario con escritura: exporta sin pedir que lo elijan.
    await byTestId('calendar-linked-chip').waitForDisplayed();
    await expect(byText('Ya está en tu calendario')).toBeExisting();
    expect(deviceEventTitles()).toContain(title);
  });

  it('cancelar el evento agrega el prefijo "Cancelado: " en el calendario', async () => {
    await byTestId('status-option-cancelled').click();
    await driver.waitUntil(() => deviceEventTitles().includes(`Cancelado: ${title}`), {
      timeout: 15000,
      interval: 500,
      timeoutMsg: 'El título del evento exportado no recibió el prefijo',
    });
    expect(deviceEventTitles()).not.toContain(title);
  });

  it('importa eventos del calendario y no los ofrece otra vez', async () => {
    await byTestId('event-back').click();
    await byTestId('menu-open').click();
    await byTestId('menu-import').click();

    // Simple + día completo + primera repetición del recurrente.
    for (const seeded of [SEEDED.simple, SEEDED.allDay, SEEDED.recurring]) {
      await byLabelStartingWith(`${seeded},`).click();
    }
    await byText('Importar 3 eventos').click();
    await expect(byText('3 eventos importados')).toBeDisplayed();

    // Los tres quedan deshabilitados con su chip; el evento exportado también aparece vinculado.
    await driver.waitUntil(async () => (await $$text('Ya importado').length) === 3, {
      timeout: 10000,
      timeoutMsg: 'Las filas importadas no quedaron marcadas "Ya importado"',
    });
    await expect(byText('Ya está en tu calendario')).toBeExisting();
    await expect(byTestId('import-submit')).toBeDisabled();
  });
});
