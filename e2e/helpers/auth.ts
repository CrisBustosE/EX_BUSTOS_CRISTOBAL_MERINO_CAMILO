import { expect } from '@wdio/globals';

import { credentials } from '../config';
import { hideKeyboardIfShown } from './device';
import { byTestId, byText } from './selectors';

/** Email nuevo para cada corrida: `usuario+e2e-<hora>@dominio`, a partir de E2E_EMAIL_BASE. */
export function uniqueEmail(): string {
  const [user, domain] = credentials.emailBase().split('@');
  if (!user || !domain)
    throw new Error('E2E_EMAIL_BASE debe ser un email, por ejemplo tu@gmail.com');
  return `${user.split('+')[0]}+e2e-${Date.now()}@${domain}`;
}

/** Espera la pantalla de inicio de sesión (botón "Iniciar sesión"). */
export async function expectLoginScreen(): Promise<void> {
  await expect(byTestId('auth-submit')).toBeDisplayed();
  await expect(byText('Iniciar sesión')).toBeDisplayed();
}

/** Espera el calendario: es la única pantalla con el menú "Más opciones". */
export async function expectCalendarScreen(): Promise<void> {
  await expect(byTestId('menu-open')).toBeDisplayed();
}

async function fillCredentials(email: string, password: string): Promise<void> {
  await byTestId('auth-email').setValue(email);
  await byTestId('auth-password').setValue(password);
}

/** Desde la pantalla de inicio de sesión, abre "Crear una cuenta" y registra la cuenta. */
export async function register(email: string, password: string): Promise<void> {
  await byTestId('auth-switch').click();
  await expect(byText('Crear cuenta')).toBeDisplayed();
  await fillCredentials(email, password);
  await byTestId('auth-confirm-password').setValue(password);
  await hideKeyboardIfShown();
  await byTestId('auth-submit').click();
}

/** Inicia sesión desde la pantalla de inicio de sesión. */
export async function login(email: string, password: string): Promise<void> {
  await fillCredentials(email, password);
  await hideKeyboardIfShown();
  await byTestId('auth-submit').click();
}

/** Cierra la sesión desde el menú del calendario, confirmando en el diálogo. */
export async function signOut(): Promise<void> {
  await byTestId('menu-open').click();
  await byTestId('menu-sign-out').click();
  await byTestId('sign-out-confirm').click();
}
