# Evidencia fase 7 · Prueba de factibilidad del calendario

Fecha: 2026-12-20. Duración: unos 15 minutos, dentro del máximo de 30 (`5_MVP.md` fase 7, `3_STACK.md` §6.2).

## Conclusión
**Funciona.** El proveedor de calendario de Android acepta un calendario `LOCAL` creado como adaptador de sincronización, y eventos simples, de día completo y recurrentes dentro de él. Por lo tanto, según `3_STACK.md` §6.2 ("Si funciona"), el setup E2E crea ese calendario local y carga los eventos de importación antes de abrir la app, sin cuenta de Google ni código de prueba en la app.

## Entorno
- Emulador `Pixel_8`, arranque en frío (`-no-snapshot-load`), Android 17 (API 37), imagen `google/sdk_gphone64_x86_64/emu64xa:17/CE2A.260420.019` con Google Play.
- Antes de la prueba no existía ningún calendario (`content query` sobre `calendars` devolvió "No result found"): hace falta crear uno.
- Comandos ejecutados con `MSYS_NO_PATHCONV=1` desde Git Bash en Windows. Dentro de `adb shell "…"` la URI va entre comillas simples porque contiene `&`.

## 1. Crear el calendario `LOCAL`
```
adb shell "content insert --uri 'content://com.android.calendar/calendars?caller_is_syncadapter=true&account_name=asisto-test&account_type=LOCAL' --bind account_name:s:asisto-test --bind account_type:s:LOCAL --bind name:s:asisto-test --bind calendar_displayName:s:'Asisto Test' --bind calendar_access_level:i:700 --bind visible:i:1 --bind sync_events:i:1 --bind calendar_timezone:s:America/Santiago --bind ownerAccount:s:asisto-test --bind calendar_color:i:-16776961"
adb shell "content query --uri content://com.android.calendar/calendars --projection _id:account_name:account_type:calendar_displayName:calendar_access_level:visible:sync_events:ownerAccount"
```
Salida:
```
Row: 0 _id=1, account_name=asisto-test, account_type=LOCAL, calendar_displayName=Asisto Test, calendar_access_level=700, visible=1, sync_events=1, ownerAccount=asisto-test
```
`calendar_access_level=700` es `CAL_ACCESS_OWNER`: el calendario permite escribir, así que debe aparecer en "calendarios con escritura" de la app.

## 2. Eventos de importación (adaptador de sincronización)
Con `U='content://com.android.calendar/events?caller_is_syncadapter=true&account_name=asisto-test&account_type=LOCAL'` y `calendar_id:i:1`, tiempos en milisegundos UTC:

| Evento | Campos clave |
|---|---|
| `Import simple` | 21 dic 13:00–14:00 UTC, `eventTimezone` America/Santiago, `allDay=0` |
| `Import dia completo` | 22 dic 00:00 → 23 dic 00:00 UTC, `eventTimezone` UTC, `allDay=1` |
| `Import recurrente` | 21 dic 15:00 UTC, `duration` PT1H, `rrule` `FREQ=DAILY;COUNT=3` |

Consulta de las filas:
```
Row: 0 _id=1, calendar_id=1, title=Import simple, dtstart=1797858000000, dtend=1797861600000, duration=NULL, rrule=NULL, allDay=0, eventTimezone=America/Santiago
Row: 1 _id=2, calendar_id=1, title=Import dia completo, dtstart=1797897600000, dtend=1797984000000, duration=NULL, rrule=NULL, allDay=1, eventTimezone=UTC
Row: 2 _id=3, calendar_id=1, title=Import recurrente, dtstart=1797865200000, dtend=NULL, duration=PT1H, rrule=FREQ=DAILY;COUNT=3, allDay=0, eventTimezone=America/Santiago
```
Instancias (`content://com.android.calendar/instances/when/1797800000000/1798400000000`): el proveedor expande el evento recurrente en 3 repeticiones, cada una con su `begin`/`end`, y marca el de día completo con `allDay=1`:
```
Row: 0 event_id=1, title=Import simple, begin=1797858000000, end=1797861600000, allDay=0
Row: 1 event_id=2, title=Import dia completo, begin=1797897600000, end=1797984000000, allDay=1
Row: 2 event_id=3, title=Import recurrente, begin=1797865200000, end=1797868800000, allDay=0
Row: 3 event_id=3, title=Import recurrente, begin=1797951600000, end=1797955200000, allDay=0
Row: 4 event_id=3, title=Import recurrente, begin=1798038000000, end=1798041600000, allDay=0
```
Esto permite probar en E2E la regla de `deviceEventId` compuesto (`{id}:{inicio ISO UTC}`) de `2_DOMAIN.md` §6.2.

## 3. Lo que hace la app al exportar (sin adaptador de sincronización)
La exportación escribe en el proveedor sin `caller_is_syncadapter`, y la verificación del E2E lee con `content query`:
```
adb shell "content insert --uri content://com.android.calendar/events --bind calendar_id:i:1 --bind title:s:'Export prueba' --bind dtstart:l:1797940000000 --bind dtend:l:1797943600000 --bind eventTimezone:s:UTC"
adb shell "content query --uri content://com.android.calendar/events --where \"title='Export prueba'\" --projection _id:title:calendar_id:dirty:_sync_id"
```
```
Row: 0 _id=4, title=Export prueba, calendar_id=1, dirty=1, _sync_id=NULL
```
Actualizar y borrar:
```
adb shell "content update --uri content://com.android.calendar/events/5 --bind title:s:'Cancelado - Export prueba'"
adb shell "content query --uri content://com.android.calendar/events --where \"_id=5\" --projection _id:title:deleted"
  Row: 0 _id=5, title=Cancelado - Export prueba, deleted=0
adb shell "content delete --uri content://com.android.calendar/events/5"
adb shell "content query --uri content://com.android.calendar/events --where \"_id=5\" --projection _id:title"
  No result found.
```
Borrar un evento de un calendario local sin sincronización elimina la fila (no queda marcada como `deleted=1`).

## 4. Limpieza entre corridas
```
adb shell "content delete --uri 'content://com.android.calendar/calendars/1?caller_is_syncadapter=true&account_name=asisto-test&account_type=LOCAL'"
```
Elimina el calendario y todos sus eventos (las consultas posteriores a `calendars` y `events` devolvieron "No result found"). El setup puede ser idempotente: borrar si existe, crear y cargar los eventos.

## Limitaciones y pendientes
- **El id del calendario no es fijo:** el setup debe leerlo con `content query` tras crear el calendario en vez de suponer `1`.
- **Dos puntos en valores:** `content ... --bind` no admite `:` dentro del valor (`Binding not well formed: title:s:Cancelado: Export prueba`). Solo afecta a los títulos sembrados por `adb`; el prefijo "Cancelado: " lo escribe `expo-calendar` desde la app.
- **No se probó `expo-calendar`:** esta prueba valida el proveedor de Android, no la librería. Falta comprobar con el development build que `getCalendarsAsync` devuelve `Asisto Test` con `allowsModifications` verdadero; se hará al implementar `services/deviceCalendar.ts`.
- **Validación manual:** sigue siendo necesaria una vez con una cuenta de Google de prueba (`5_MVP.md` fase 7), con capturas en `docs/img/`.
