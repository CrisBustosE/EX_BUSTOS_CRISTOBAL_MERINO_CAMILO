import { adb, deviceDate } from './device';

// Calendario del dispositivo para el flujo 4 (docs/3_STACK.md §6.2). La prueba de factibilidad
// (docs/evidencia/fase7-factibilidad.md) mostró que Android acepta un calendario `LOCAL` creado
// como adaptador de sincronización, sin cuenta de Google ni código de prueba en la app.

const ACCOUNT = 'asisto-test';
const PROVIDER = 'content://com.android.calendar';
const SYNC = `caller_is_syncadapter=true&account_name=${ACCOUNT}&account_type=LOCAL`;

/** Títulos de los eventos de importación que carga `seedCalendar`. */
export const SEEDED = {
  simple: 'E2E Import simple',
  allDay: 'E2E Import dia completo',
  recurring: 'E2E Import recurrente',
};

// `adb shell` une los argumentos y el shell del dispositivo los vuelve a separar: el comando
// completo se pasa como un solo texto, con los valores con espacios entre comillas simples.
const shell = (command: string) => adb('shell', command);

/** Primera columna `_id` del resultado de `content query`; `null` si no hay filas. */
const firstId = (out: string) => /_id=(\d+)/.exec(out)?.[1] ?? null;

/**
 * Deja un calendario `LOCAL` "Asisto Test" con permiso de escritura y tres eventos de
 * importación: simple, de día completo y recurrente (3 repeticiones). Es idempotente: borra el
 * calendario anterior (y con él sus eventos) antes de crearlo. Los eventos caen en los días +2,
 * +3 y +4 respecto de la fecha del emulador, dentro del rango por defecto de la pantalla
 * Importar (hoy a 30 días). Devuelve el id del calendario, que no es fijo.
 */
export function seedCalendar(): string {
  shell(`content delete --uri '${PROVIDER}/calendars?${SYNC}'`);
  shell(
    `content insert --uri '${PROVIDER}/calendars?${SYNC}'` +
      ` --bind account_name:s:${ACCOUNT} --bind account_type:s:LOCAL --bind name:s:${ACCOUNT}` +
      ` --bind calendar_displayName:s:'Asisto Test' --bind calendar_access_level:i:700` +
      ` --bind visible:i:1 --bind sync_events:i:1 --bind calendar_timezone:s:UTC` +
      ` --bind ownerAccount:s:${ACCOUNT} --bind calendar_color:i:-16776961`,
  );
  const id = firstId(
    shell(
      `content query --uri ${PROVIDER}/calendars --projection _id --where "account_name='${ACCOUNT}'"`,
    ),
  );
  if (!id) throw new Error('No se pudo crear el calendario local de prueba');

  const [year, month, day] = deviceDate().split('-').map(Number);
  const at = (offset: number, hour: number) => Date.UTC(year, month - 1, day + offset, hour);
  const insert = (binds: string) =>
    shell(`content insert --uri '${PROVIDER}/events?${SYNC}' --bind calendar_id:i:${id} ${binds}`);

  insert(
    `--bind title:s:'${SEEDED.simple}' --bind dtstart:l:${at(2, 13)} --bind dtend:l:${at(2, 14)}` +
      ` --bind eventTimezone:s:UTC`,
  );
  insert(
    `--bind title:s:'${SEEDED.allDay}' --bind dtstart:l:${at(3, 0)} --bind dtend:l:${at(4, 0)}` +
      ` --bind allDay:i:1 --bind eventTimezone:s:UTC`,
  );
  insert(
    `--bind title:s:'${SEEDED.recurring}' --bind dtstart:l:${at(2, 15)} --bind duration:s:PT1H` +
      ` --bind rrule:s:'FREQ=DAILY;COUNT=3' --bind eventTimezone:s:UTC`,
  );
  return id;
}

/**
 * Títulos de los eventos que hay ahora en el proveedor de calendario del dispositivo. Sirve para
 * verificar la exportación contra la fuente real, sin depender de la sincronización con la nube.
 */
export function deviceEventTitles(): string[] {
  const out = shell(
    `content query --uri ${PROVIDER}/events --projection _id:title --where "deleted=0"`,
  );
  return [...out.matchAll(/title=(.*)$/gm)].map((m) => m[1].trim());
}
