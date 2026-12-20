# Evidencia E2E · flujos 2 y 5

Fecha: 2026-12-20

## Entorno
- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play.
- Arranque en frío: `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`, con las tres escalas de animación en 0. Tras el arranque apareció un "Application Not Responding: com.android.systemui"; se cerró con "Wait" y en los 2 minutos siguientes no volvió a aparecer, antes de instalar la app.
- Versiones: Appium 3.9.1, UiAutomator2 driver 8.7.3 (`APPIUM_HOME` local en `e2e/.appium`), WebdriverIO 9.32.0.
- APK: `android/app/build/outputs/apk/release/app-release.apk` con `expo-location`, generado con `npx expo prebuild --clean --platform android` y `gradlew assembleRelease -PreactNativeArchitectures=x86_64` (`BUILD SUCCESSFUL in 28m 8s`). Se desinstaló la app y se instaló este APK antes de la serie.

## sha256 del APK instalado (`npm --prefix e2e run apk:hash`)
| Momento | sha256 |
|---|---|
| Antes de la corrida | `9f120795eb6aeee7da46b9c5e9fe955832e93f415f830626386117a1d7d15608` |
| Después de la corrida | `9f120795eb6aeee7da46b9c5e9fe955832e93f415f830626386117a1d7d15608` |

## Corrida (`npm --prefix e2e test`)
Log: `e2e/logs/run-20261220-171727-emulator-5554-3.log` (local, no versionado). Salida completa:

```
> asisto-e2e@1.0.0 test
> wdio run wdio.conf.ts


Execution of 4 workers started at 2026-12-20T20:17:54.565Z

[0-0] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-0] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-1] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/events.e2e.ts
[0-1] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/events.e2e.ts
[0-2] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts
[0-2] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts
[0-3] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/weather.e2e.ts
[0-3] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/weather.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[app-release.apk Android #0-0] Running: app-release.apk on Android
[app-release.apk Android #0-0] Session ID: c2dd0d35-956e-4ff5-8734-886587049f92
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] » specs\auth.e2e.ts
[app-release.apk Android #0-0] Flujo 1 · Cuenta y sesión
[app-release.apk Android #0-0]    ✓ registra una cuenta nueva y entra al calendario
[app-release.apk Android #0-0]    ✓ la sesión sigue activa al cerrar y volver a abrir la app
[app-release.apk Android #0-0]    ✓ cerrar sesión vuelve al inicio de sesión
[app-release.apk Android #0-0]    ✓ con una contraseña incorrecta muestra el error y no entra
[app-release.apk Android #0-0]    ✓ inicia sesión con la cuenta creada
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] 5 passing (47.5s)
------------------------------------------------------------------
[app-release.apk Android #0-1] Running: app-release.apk on Android
[app-release.apk Android #0-1] Session ID: 3c5a6f50-40ec-4409-9cc1-fba644f49f5b
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] » specs\events.e2e.ts
[app-release.apk Android #0-1] Flujo 2 · Crear, editar y eliminar un evento
[app-release.apk Android #0-1]    ✓ sin título no guarda y muestra el error del campo
[app-release.apk Android #0-1]    ✓ crea un evento y aparece en la lista del día
[app-release.apk Android #0-1]    ✓ abre el detalle con los datos guardados
[app-release.apk Android #0-1]    ✓ edita el título y el detalle muestra el cambio
[app-release.apk Android #0-1]    ✓ cancelar en el diálogo no elimina el evento
[app-release.apk Android #0-1]    ✓ confirmar elimina el evento y vuelve a la lista sin él
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] 6 passing (40.7s)
------------------------------------------------------------------
[app-release.apk Android #0-2] Running: app-release.apk on Android
[app-release.apk Android #0-2] Session ID: c4961a40-98be-4327-afbc-96fceb0db2fb
[app-release.apk Android #0-2]
[app-release.apk Android #0-2] » specs\smoke.e2e.ts
[app-release.apk Android #0-2] Smoke
[app-release.apk Android #0-2]    ✓ abre la app y, sin sesión, muestra el inicio de sesión
[app-release.apk Android #0-2]
[app-release.apk Android #0-2] 1 passing (8s)
------------------------------------------------------------------
[app-release.apk Android #0-3] Running: app-release.apk on Android
[app-release.apk Android #0-3] Session ID: f4427725-667d-4ec3-91e9-746c342b4618
[app-release.apk Android #0-3]
[app-release.apk Android #0-3] » specs\weather.e2e.ts
[app-release.apk Android #0-3] Flujo 5 · Ubicación por búsqueda y clima
[app-release.apk Android #0-3]    ✓ busca una comuna, la asigna y guarda el evento
[app-release.apk Android #0-3]    ✓ el detalle muestra el pronóstico con la atribución
[app-release.apk Android #0-3]    ✓ al quitar la ubicación, el detalle pide añadir una
[app-release.apk Android #0-3]
[app-release.apk Android #0-3] 3 passing (43s)


Spec Files:	 4 passed, 4 total (100% completed) in 00:03:18
```

Los flujos 1, 2 y 5 crean cada uno una cuenta nueva; se eliminan a mano desde el panel de Supabase (Authentication > Users).
