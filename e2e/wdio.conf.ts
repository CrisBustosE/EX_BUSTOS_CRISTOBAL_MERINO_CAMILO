import fs from 'node:fs';
import path from 'node:path';

import { driver } from '@wdio/globals';
import type { Options } from '@wdio/types';

import { APK, APP_PACKAGE, APPIUM_HOME, DEVICE_NAME, LOGS_DIR, UDID } from './config';

// Lo hereda el servidor Appium que levanta @wdio/appium-service.
process.env.APPIUM_HOME = APPIUM_HOME;

let failures = 0;

export const config: Options.Testrunner & { capabilities: WebdriverIO.Capabilities[] } = {
  runner: 'local',
  specs: ['./specs/**/*.e2e.ts'],
  maxInstances: 1,
  logLevel: 'warn',
  outputDir: './logs',
  waitforTimeout: 15000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 1,
  services: ['appium'],
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 90000 },
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': DEVICE_NAME,
      'appium:udid': UDID,
      'appium:app': APK,
      'appium:appPackage': APP_PACKAGE,
      // Appium no abre la app al crear la sesión: resetApp() la abre una sola vez (lección de la
      // EVA 3: un lanzamiento seguido de `pm clear` y relanzamiento dejaba una tarea vieja que
      // mataba el proceso nuevo).
      'appium:autoLaunch': false,
      'appium:autoGrantPermissions': false,
      'appium:newCommandTimeout': 240,
    },
  ],

  // Diagnóstico: si una prueba falla, guarda captura y árbol de la pantalla en e2e/logs/,
  // con nombre único (fecha-hora, emulador y número de fallo); nunca se sobrescribe un log.
  afterTest: async (test, _context, { passed }) => {
    if (passed) return;
    failures += 1;
    try {
      fs.mkdirSync(LOGS_DIR, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const name = `${stamp}_${UDID}_${failures}_${test.title.replace(/[^\w]+/g, '_')}`;
      fs.writeFileSync(path.join(LOGS_DIR, `${name}.png`), await driver.takeScreenshot(), 'base64');
      fs.writeFileSync(path.join(LOGS_DIR, `${name}.xml`), await driver.getPageSource());
    } catch (error) {
      console.warn('No se pudo guardar el diagnóstico de la prueba fallida:', error);
    }
  },
};
