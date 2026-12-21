import { browser, driver, expect } from '@wdio/globals';

import { APP_PACKAGE, credentials } from '../config';
import { resetApp } from '../helpers/app';
import { expectCalendarScreen, register, uniqueEmail } from '../helpers/auth';
import { foregroundPackage, hideKeyboardIfShown, isGranted } from '../helpers/device';
import { createEvent, eventCard, saveEvent, selectDay, tomorrow } from '../helpers/events';
import { byResourceIdMatching, byTestId, byText, scrollToTestId } from '../helpers/selectors';

// Flujo 6 de docs/3_STACK.md §6.2: permisos de ubicación y de calendario denegados en el
// diálogo real del sistema, sin `pm revoke`.
//
// Android 11+ cuenta dos rechazos seguidos como "no volver a preguntar": las pruebas corren en
// orden sobre la misma sesión de la app y recorren primero → segundo rechazo → bloqueado.

const FINE_LOCATION = 'android.permission.ACCESS_FINE_LOCATION';
const READ_CALENDAR = 'android.permission.READ_CALENDAR';
const DENIED = 'Sin acceso a tu ubicación. Puedes activarlo en Ajustes.';
const CALENDAR_DENIED = 'Sin acceso a tu calendario. Puedes activarlo en Ajustes.';
// "No permitir" del diálogo del sistema; en el segundo rechazo Android usa otro id.
// Sin `\` en el patrón (ver byResourceIdMatching): el punto sin escapar también calza con el real.
const systemDeny = () =>
  byResourceIdMatching('com.android.permissioncontroller:id/permission_deny(_and_dont_ask_again)?_button');
const NETWORK_TIMEOUT = 30000;

async function tapUseCurrent(): Promise<void> {
  await hideKeyboardIfShown();
  await scrollToTestId('location-use-current');
  await byTestId('location-use-current').click();
}

/** Espera a que se vaya el Snackbar (dura 5 s), para que no tape los botones. */
async function waitSnackbarGone(snackbar = 'location-snackbar'): Promise<void> {
  await byTestId(snackbar).waitForExist({ reverse: true, timeout: 10000 });
}

/** Comprueba que no aparece ningún diálogo (ni el explicativo ni el del sistema). */
async function expectNoDialogs(dialog = 'location-permission-dialog'): Promise<void> {
  await driver.pause(1500);
  await expect(byTestId(dialog)).not.toExist();
  await expect(systemDeny()).not.toExist();
}

/** "Añadir a mi calendario" → "Continuar" → "No permitir" en el diálogo del sistema. */
async function denyCalendarInSystemDialog(): Promise<void> {
  await byTestId('calendar-add').click();
  await byTestId('calendar-permission-continue').click();
  await systemDeny().waitForDisplayed({ timeout: 10000 });
  await systemDeny().click();
}

describe('Flujo 6 · Permiso de ubicación denegado', () => {
  const title = `E2E Permiso ${Date.now()}`;

  before(async () => {
    await resetApp();
    await register(uniqueEmail(), credentials.password());
    await expectCalendarScreen();
    await selectDay(tomorrow());
    await byTestId('fab-new-event').click();
    await byTestId('event-title').setValue(title);
  });

  it('no pide el permiso al abrir la app ni el formulario', async () => {
    await expectNoDialogs();
    expect(isGranted(FINE_LOCATION)).toBe(false);
  });

  it('"Ahora no" cierra la explicación sin abrir el diálogo del sistema', async () => {
    await tapUseCurrent();
    await expect(byText('Acceso a tu ubicación')).toBeDisplayed();
    await byTestId('location-permission-not-now').click();

    await expectNoDialogs();
    expect(isGranted(FINE_LOCATION)).toBe(false);
  });

  it('al negarlo en el diálogo del sistema avisa con la acción "Ajustes"', async () => {
    await tapUseCurrent();
    await byTestId('location-permission-continue').click();
    await systemDeny().waitForDisplayed({ timeout: 10000 });
    await systemDeny().click();

    await expect(byText(DENIED)).toBeDisplayed();
    await expect(byTestId('location-snackbar-settings')).toBeDisplayed();
    await expect(byTestId('location-chip')).not.toExist();
    expect(isGranted(FINE_LOCATION)).toBe(false);
    await waitSnackbarGone();
  });

  it('tras el segundo rechazo queda bloqueado: avisa al instante, sin diálogos', async () => {
    // Segundo intento: vuelve a explicar y a abrir el diálogo del sistema.
    await tapUseCurrent();
    await byTestId('location-permission-continue').click();
    await systemDeny().waitForDisplayed({ timeout: 10000 });
    await systemDeny().click();
    await expect(byText(DENIED)).toBeDisplayed();
    await waitSnackbarGone();

    // Tercero: Android ya no muestra el diálogo y la app tampoco explica de nuevo.
    await tapUseCurrent();
    await expect(byText(DENIED)).toBeDisplayed();
    await expectNoDialogs();
  });

  it('"Ajustes" abre los ajustes del sistema y al volver sigue el formulario', async () => {
    if (!(await byTestId('location-snackbar-settings').isExisting())) await tapUseCurrent();
    await byTestId('location-snackbar-settings').click();

    await browser.waitUntil(() => foregroundPackage() !== APP_PACKAGE, {
      timeout: 10000,
      timeoutMsg: 'No se abrieron los Ajustes del sistema',
    });
    await driver.back();
    await browser.waitUntil(() => foregroundPackage() === APP_PACKAGE, {
      timeout: 10000,
      timeoutMsg: 'No se volvió a la app',
    });
    await expect(byTestId('event-title')).toHaveText(title);
  });

  it('sin permiso, la búsqueda asigna la ubicación y el evento se guarda', async () => {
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
});

describe('Flujo 6 · Permiso de calendario denegado', () => {
  const title = `E2E Permiso calendario ${Date.now()}`;

  before(async () => {
    await resetApp();
    await register(uniqueEmail(), credentials.password());
    await expectCalendarScreen();
    await selectDay(tomorrow());
    await createEvent(title, 'Sala E2E');
    await eventCard(title).click();
  });

  it('"Ahora no" cierra la explicación sin abrir el diálogo del sistema', async () => {
    await byTestId('calendar-add').click();
    await expect(byText('Acceso a tu calendario')).toBeDisplayed();
    await byTestId('calendar-permission-not-now').click();

    await expectNoDialogs('calendar-permission-dialog');
    expect(isGranted(READ_CALENDAR)).toBe(false);
  });

  it('al negarlo en el diálogo del sistema avisa con "Ajustes" y el evento no se exporta', async () => {
    await denyCalendarInSystemDialog();

    await expect(byText(CALENDAR_DENIED)).toBeDisplayed();
    await expect(byText('Ajustes')).toBeDisplayed();
    await expect(byTestId('calendar-linked-chip')).not.toExist();
    await expect(byTestId('calendar-add')).toBeDisplayed();
    expect(isGranted(READ_CALENDAR)).toBe(false);
    await waitSnackbarGone('calendar-snackbar');
  });

  it('tras el segundo rechazo queda bloqueado: avisa al instante, sin diálogos', async () => {
    await denyCalendarInSystemDialog();
    await expect(byText(CALENDAR_DENIED)).toBeDisplayed();
    await waitSnackbarGone('calendar-snackbar');

    await byTestId('calendar-add').click();
    await expect(byText(CALENDAR_DENIED)).toBeDisplayed();
    await expectNoDialogs('calendar-permission-dialog');
  });

  it('sin permiso, la pantalla Importar avisa sin diálogos y se puede volver', async () => {
    await byTestId('event-back').click();
    await byTestId('menu-open').click();
    await byTestId('menu-import').click();

    await expect(byText(CALENDAR_DENIED)).toBeDisplayed();
    await expect(byTestId('import-from')).toBeDisabled();
    await expectNoDialogs('import-permission-dialog');

    await byTestId('import-back').click();
    await expectCalendarScreen();
  });
});
