import { execFileSync } from 'node:child_process';
import { driver } from '@wdio/globals';
import { APP_PACKAGE, UDID } from '../config';

// Solo cuentan la tarea y sus actividades: `mLastFocusedRootTask=Task{...}` queda para siempre en el dump.
const TASK_LINE = new RegExp(
  `(^\\s*\\* Task\\{|ActivityRecord\\{).*${APP_PACKAGE.replace(/\./g, '\\.')}`,
  'm',
);

/**
 * Estado limpio: termina la app, espera a que el sistema suelte su tarea (~1 s tras el force-stop),
 * borra los datos y la vuelve a abrir. Con la tarea viva, `pm clear` dispara "Destroy timeout of
 * remove-task" ~1 s después y mata el proceso relanzado (diagnosticado en la EVA 3).
 */
export async function resetApp(): Promise<void> {
  await driver.terminateApp(APP_PACKAGE);
  await driver.waitUntil(
    async () => {
      const dump = execFileSync('adb', ['-s', UDID, 'shell', 'dumpsys', 'activity', 'activities'], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
      return !TASK_LINE.test(dump);
    },
    {
      timeout: 10000,
      interval: 100,
      timeoutMsg: `${APP_PACKAGE} sigue con tarea en dumpsys tras 10 s`,
    },
  );
  execFileSync('adb', ['-s', UDID, 'shell', 'pm', 'clear', APP_PACKAGE], { stdio: 'pipe' });
  await driver.activateApp(APP_PACKAGE);
}

/** Cierra y vuelve a abrir la app SIN borrar datos (para probar persistencia). */
export async function restartApp(): Promise<void> {
  await driver.terminateApp(APP_PACKAGE);
  await driver.activateApp(APP_PACKAGE);
}
