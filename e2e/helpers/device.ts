import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { $, driver } from '@wdio/globals';

import { APP_PACKAGE, UDID } from '../config';

/** Ejecuta `adb -s <UDID> ...` y devuelve la salida. */
export const adb = (...args: string[]): string =>
  execFileSync('adb', ['-s', UDID, ...args], { encoding: 'utf8', stdio: 'pipe' });

/**
 * Concede permisos con `pm grant`. Solo en el setup, antes de abrir la app: cambiar permisos
 * con la app abierta termina su proceso (docs/3_STACK.md §6.2).
 */
export function grantPermissions(...permissions: string[]): void {
  for (const permission of permissions) adb('shell', 'pm', 'grant', APP_PACKAGE, permission);
}

/** Revoca permisos con `pm revoke`. Igual que `grantPermissions`: solo en el setup. */
export function revokePermissions(...permissions: string[]): void {
  for (const permission of permissions) adb('shell', 'pm', 'revoke', APP_PACKAGE, permission);
}

/**
 * sha256 del APK instalado en el dispositivo (`pm path` + `adb pull`). Se compara antes y
 * después de cada serie de corridas para asegurar qué build se probó (docs/3_STACK.md §6.2).
 */
export function installedApkSha256(): string {
  const remote = adb('shell', 'pm', 'path', APP_PACKAGE)
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.startsWith('package:') && line.endsWith('base.apk'));
  if (!remote) throw new Error(`${APP_PACKAGE} no está instalada en ${UDID}`);

  const local = path.join(os.tmpdir(), `asisto-installed-${Date.now()}.apk`);
  try {
    adb('pull', remote.replace('package:', ''), local);
    return createHash('sha256').update(fs.readFileSync(local)).digest('hex');
  } finally {
    fs.rmSync(local, { force: true });
  }
}

/**
 * Pulsa "Permitir" en el diálogo real del sistema (docs/3_STACK.md §6.2: los permisos se
 * prueban con el diálogo verdadero, no con `pm grant` con la app abierta).
 */
export async function allowSystemPermission(): Promise<void> {
  const allow = $(
    'android=new UiSelector().resourceId("com.android.permissioncontroller:id/permission_allow_button")',
  );
  await allow.waitForDisplayed({ timeout: 10000 });
  await allow.click();
}

/** Cierra el teclado si está abierto, para que no tape el botón que se va a pulsar. */
export async function hideKeyboardIfShown(): Promise<void> {
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
}

/** Fecha local del emulador (`YYYY-MM-DD`). Puede no coincidir con la del PC. */
export function deviceDate(): string {
  return adb('shell', 'date', '+%Y-%m-%d').trim();
}

/** Desfase horario del emulador en formato ISO (`-03:00`), para construir horas locales. */
export function deviceUtcOffset(): string {
  const raw = adb('shell', 'date', '+%z').trim(); // p. ej. "-0300"
  return `${raw.slice(0, 3)}:${raw.slice(3, 5)}`;
}

/** Si el permiso está concedido a la app, según `dumpsys package`. */
export function isGranted(permission: string): boolean {
  return new RegExp(`${permission.replace(/\./g, '\\.')}: granted=true`).test(
    adb('shell', 'dumpsys', 'package', APP_PACKAGE),
  );
}

/** Paquete de la actividad en primer plano (para saber si se abrieron los Ajustes del sistema). */
export function foregroundPackage(): string {
  const line = adb('shell', 'dumpsys', 'activity', 'activities')
    .split('\n')
    .find((l) => l.includes('topResumedActivity='));
  return /u0 ([\w.]+)\//.exec(line ?? '')?.[1] ?? '';
}
