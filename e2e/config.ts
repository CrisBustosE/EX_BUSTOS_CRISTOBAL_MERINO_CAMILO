import path from 'node:path';

import { config as loadEnv } from 'dotenv';

loadEnv({ path: path.resolve(__dirname, '.env'), quiet: true });
// URL y anon key de Supabase: las mismas del .env de la app (solo para preparar datos de prueba).
loadEnv({ path: path.resolve(__dirname, '../.env'), quiet: true });

export const APP_PACKAGE = 'com.asisto.app';
export const UDID = process.env.E2E_UDID ?? 'emulator-5554';
export const DEVICE_NAME = process.env.E2E_DEVICE_NAME ?? 'Pixel_8';
export const APK =
  process.env.E2E_APK ??
  path.resolve(__dirname, '../android/app/build/outputs/apk/release/app-release.apk');
// El driver de Appium se instala dentro de e2e/ (no en ~/.appium).
export const APPIUM_HOME = path.resolve(__dirname, '.appium');
export const LOGS_DIR = path.resolve(__dirname, 'logs');

function required(name: 'E2E_EMAIL_BASE' | 'E2E_PASSWORD'): string {
  const value = name === 'E2E_EMAIL_BASE' ? process.env.E2E_EMAIL_BASE : process.env.E2E_PASSWORD;
  if (!value) throw new Error(`Falta ${name} en e2e/.env (ver e2e/.env.example)`);
  return value;
}

/** Credenciales de las cuentas que crea el flujo 1. Se leen al usarlas, no al cargar. */
export const credentials = {
  emailBase: () => required('E2E_EMAIL_BASE'),
  password: () => required('E2E_PASSWORD'),
};
