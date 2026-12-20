# Evidencia E2E · flujo 3

Fecha: 2026-12-20

## Entorno
- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play.
- Arranque en frío: `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`, con las tres escalas de animación en 0. Tras el arranque apareció un "Application Not Responding: com.android.systemui"; se cerró con "Wait" y en los 2 minutos siguientes no volvió a aparecer, antes de instalar la app.
- Versiones: Appium 3.9.1, UiAutomator2 driver 8.7.3 (`APPIUM_HOME` local en `e2e/.appium`), WebdriverIO 9.32.0, `@supabase/supabase-js` 2.120.1 (solo para preparar datos de prueba con la anon key).
- APK: `android/app/build/outputs/apk/release/app-release.apk` con la fase 5, generado con `gradlew assembleRelease -PreactNativeArchitectures=x86_64` (`BUILD SUCCESSFUL in 2m 52s`, bundle JS regenerado). Se desinstaló la app y se instaló este APK antes de la serie.

## sha256 del APK instalado (`npm --prefix e2e run apk:hash`)
| Momento | sha256 |
|---|---|
| Antes de la corrida | `2990be38a2db73947dd3759870a23a1c616cf522d941cf8ea7d23aa90d96fc7c` |
| Después de la corrida | `2990be38a2db73947dd3759870a23a1c616cf522d941cf8ea7d23aa90d96fc7c` |

## Corrida (`npm --prefix e2e test`)
Log: `e2e/logs/run-20261220-184917-emulator-5554-4.log` (local, no versionado). Salida completa:

```
> asisto-e2e@1.0.0 test
> wdio run wdio.conf.ts


Execution of 5 workers started at 2026-12-20T21:49:39.000Z

[0-0] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/attendance.e2e.ts
[0-0] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/attendance.e2e.ts
[0-1] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-1] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-2] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/events.e2e.ts
[0-2] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/events.e2e.ts
[0-3] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts
[0-3] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts
[0-4] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/weather.e2e.ts
[0-4] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/weather.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[app-release.apk Android #0-0] Running: app-release.apk on Android
[app-release.apk Android #0-0] Session ID: 6f8709c3-c306-4dc2-8a22-42ec65a25118
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] » specs\attendance.e2e.ts
[app-release.apk Android #0-0] Flujo 3 · Estado de asistencia
[app-release.apk Android #0-0]    ✓ antes del inicio ofrece Sin respuesta, Asistiré y Cancelado
[app-release.apk Android #0-0]    ✓ elegir Asistiré se ve en la lista y se conserva al reabrir la app
[app-release.apk Android #0-0]    ✓ después del inicio pregunta ¿Asististe? y solo ofrece Asistí, No asistí y Cancelado
[app-release.apk Android #0-0]    ✓ responder Asistí cierra la pregunta y queda en la lista
[app-release.apk Android #0-0]    ✓ Cancelado se puede elegir siempre y queda en la lista
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] 5 passing (41.6s)
------------------------------------------------------------------
[app-release.apk Android #0-1] Running: app-release.apk on Android
[app-release.apk Android #0-1] Session ID: b6c2a9de-ba37-49f8-9898-9aa80447159f
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] » specs\auth.e2e.ts
[app-release.apk Android #0-1] Flujo 1 · Cuenta y sesión
[app-release.apk Android #0-1]    ✓ registra una cuenta nueva y entra al calendario
[app-release.apk Android #0-1]    ✓ la sesión sigue activa al cerrar y volver a abrir la app
[app-release.apk Android #0-1]    ✓ cerrar sesión vuelve al inicio de sesión
[app-release.apk Android #0-1]    ✓ con una contraseña incorrecta muestra el error y no entra
[app-release.apk Android #0-1]    ✓ inicia sesión con la cuenta creada
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] 5 passing (33.1s)
------------------------------------------------------------------
[app-release.apk Android #0-2] Running: app-release.apk on Android
[app-release.apk Android #0-2] Session ID: 52645552-7388-42f3-b6b3-f5b683b13a4d
[app-release.apk Android #0-2]
[app-release.apk Android #0-2] » specs\events.e2e.ts
[app-release.apk Android #0-2] Flujo 2 · Crear, editar y eliminar un evento
[app-release.apk Android #0-2]    ✓ sin título no guarda y muestra el error del campo
[app-release.apk Android #0-2]    ✓ crea un evento y aparece en la lista del día
[app-release.apk Android #0-2]    ✓ abre el detalle con los datos guardados
[app-release.apk Android #0-2]    ✓ edita el título y el detalle muestra el cambio
[app-release.apk Android #0-2]    ✓ cancelar en el diálogo no elimina el evento
[app-release.apk Android #0-2]    ✓ confirmar elimina el evento y vuelve a la lista sin él
[app-release.apk Android #0-2]
[app-release.apk Android #0-2] 6 passing (45.9s)
------------------------------------------------------------------
[app-release.apk Android #0-3] Running: app-release.apk on Android
[app-release.apk Android #0-3] Session ID: 47cea73b-9e12-4966-8d01-474999b4e361
[app-release.apk Android #0-3]
[app-release.apk Android #0-3] » specs\smoke.e2e.ts
[app-release.apk Android #0-3] Smoke
[app-release.apk Android #0-3]    ✓ abre la app y, sin sesión, muestra el inicio de sesión
[app-release.apk Android #0-3]
[app-release.apk Android #0-3] 1 passing (5.7s)
------------------------------------------------------------------
[app-release.apk Android #0-4] Running: app-release.apk on Android
[app-release.apk Android #0-4] Session ID: 73572983-78d0-4878-98a0-80ef085355b1
[app-release.apk Android #0-4]
[app-release.apk Android #0-4] » specs\weather.e2e.ts
[app-release.apk Android #0-4] Flujo 5 · Ubicación por búsqueda y clima
[app-release.apk Android #0-4]    ✓ busca una comuna, la asigna y guarda el evento
[app-release.apk Android #0-4]    ✓ el detalle muestra el pronóstico con la atribución
[app-release.apk Android #0-4]    ✓ al quitar la ubicación, el detalle pide añadir una
[app-release.apk Android #0-4]
[app-release.apk Android #0-4] 3 passing (40.6s)


Spec Files:	 5 passed, 5 total (100% completed) in 00:03:45
```

Los flujos 1, 2, 3 y 5 crean cada uno una cuenta nueva; se eliminan a mano desde el panel de Supabase (Authentication > Users).
