import { driver, expect } from '@wdio/globals';

import { credentials } from '../config';
import { resetApp } from '../helpers/app';
import { expectCalendarScreen, register, uniqueEmail } from '../helpers/auth';
import { eventCard, saveEvent, selectDay, tomorrow } from '../helpers/events';
import { byLabel, byTestId, byText, scrollToTestId } from '../helpers/selectors';

// Flujo 5 de docs/3_STACK.md §6.2: ubicación por búsqueda y clima en el detalle. Usa la red
// real (Geocoding y Forecast de Open-Meteo), así que los tiempos de espera son más largos. El
// evento es de mañana: queda dentro de la ventana de 7 días del pronóstico.
describe('Flujo 5 · Ubicación por búsqueda y clima', () => {
  const title = `E2E Clima ${Date.now()}`;
  const NETWORK_TIMEOUT = 30000;

  before(async () => {
    await resetApp();
    await register(uniqueEmail(), credentials.password());
    await expectCalendarScreen();
    await selectDay(tomorrow());
  });

  it('busca una comuna, la asigna y guarda el evento', async () => {
    await byTestId('fab-new-event').click();
    await byTestId('event-title').setValue(title);
    await scrollToTestId('location-search-open');
    await byTestId('location-search-open').click();

    await byTestId('location-search-input').setValue('Coquimbo');
    await byTestId('location-result-0').waitForDisplayed({ timeout: NETWORK_TIMEOUT });
    await byTestId('location-result-0').click();

    await expect(byTestId('location-chip')).toHaveAttribute(
      'content-desc',
      expect.stringContaining('Coquimbo'),
    );
    await saveEvent();
    await expect(byText('Evento creado')).toBeDisplayed();
  });

  it('el detalle muestra el pronóstico con la atribución', async () => {
    await eventCard(title).click();
    await driver.waitUntil(
      async () => {
        await scrollToTestId('weather-section-success');
        return byTestId('weather-section-success').isExisting();
      },
      { timeout: NETWORK_TIMEOUT, interval: 2000, timeoutMsg: 'No llegó el pronóstico' },
    );
    await expect(byText('Datos del clima: Open-Meteo (CC BY 4.0)')).toBeExisting();
  });

  it('al quitar la ubicación, el detalle pide añadir una', async () => {
    await byTestId('event-edit').click();
    await scrollToTestId('location-chip');
    await byLabel('Quitar ubicación').click();
    await byTestId('location-chip').waitForExist({ reverse: true });
    await saveEvent();
    await expect(byText('Cambios guardados')).toBeDisplayed();
    await scrollToTestId('weather-section-no_location');
    await expect(byTestId('weather-add-location')).toBeExisting();
  });
});
