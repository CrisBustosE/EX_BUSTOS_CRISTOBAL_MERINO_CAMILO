import { expect } from '@wdio/globals';

import { credentials } from '../config';
import { resetApp, restartApp } from '../helpers/app';
import {
  expectCalendarScreen,
  expectLoginScreen,
  login,
  register,
  signOut,
  uniqueEmail,
} from '../helpers/auth';
import { byText } from '../helpers/selectors';

// Flujo 1 de docs/3_STACK.md §6.2 (criterio 1 de docs/1_BRIEF.md §8). Los pasos dependen del
// anterior: se crea una cuenta nueva y se sigue con ella hasta volver a entrar.
describe('Flujo 1 · Cuenta y sesión', () => {
  const email = uniqueEmail();
  const password = credentials.password();

  before(async () => {
    await resetApp();
  });

  it('registra una cuenta nueva y entra al calendario', async () => {
    await expectLoginScreen();
    await register(email, password);
    await expectCalendarScreen();
  });

  it('la sesión sigue activa al cerrar y volver a abrir la app', async () => {
    await restartApp();
    await expectCalendarScreen();
  });

  it('cerrar sesión vuelve al inicio de sesión', async () => {
    await signOut();
    await expectLoginScreen();
  });

  it('con una contraseña incorrecta muestra el error y no entra', async () => {
    await login(email, `${password}-incorrecta`);
    await expect(byText('Email o contraseña incorrectos.')).toBeDisplayed();
    await expectLoginScreen();
  });

  it('inicia sesión con la cuenta creada', async () => {
    await restartApp();
    await expectLoginScreen();
    await login(email, password);
    await expectCalendarScreen();
  });
});
