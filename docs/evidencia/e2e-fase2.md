# Evidencia E2E fase 2 · smoke y flujo 1

Fecha: 2026-12-20

## Entorno
- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play.
- Arranque en frío: `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`, con las tres escalas de animación en 0 (`settings put global ... 0`).
- Versiones: Appium 3.9.1, UiAutomator2 driver 8.7.3 (`APPIUM_HOME` local en `e2e/.appium`), WebdriverIO 9.32.0.
- APK: `android/app/build/outputs/apk/release/app-release.apk`, generado con `gradlew assembleRelease -PreactNativeArchitectures=x86_64` (`BUILD SUCCESSFUL in 28m 7s`).

## sha256 del APK instalado (`npm --prefix e2e run apk:hash`)
| Momento | sha256 |
|---|---|
| Antes de la corrida | `7e84d7379fc0944c2d0ff4653d90087248a252ea325d0ca7266e442a87bf2f48` |
| Después de la corrida | `7e84d7379fc0944c2d0ff4653d90087248a252ea325d0ca7266e442a87bf2f48` |

## Corrida (`npm --prefix e2e test`)
Log: `e2e/logs/run-20261220-160558-emulator-5554-2.log` (local, no versionado). Salida completa:

```
> asisto-e2e@1.0.0 test
> wdio run wdio.conf.ts


Execution of 2 workers started at 2026-12-20T19:06:07.456Z

[0-0] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-0] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/auth.e2e.ts
[0-1] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts
[0-1] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/smoke.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[app-release.apk Android #0-0] Running: app-release.apk on Android
[app-release.apk Android #0-0] Session ID: ee225046-1128-41c8-992a-1d298410f16e
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] » specs\auth.e2e.ts
[app-release.apk Android #0-0] Flujo 1 · Cuenta y sesión
[app-release.apk Android #0-0]    ✓ registra una cuenta nueva y entra al calendario
[app-release.apk Android #0-0]    ✓ la sesión sigue activa al cerrar y volver a abrir la app
[app-release.apk Android #0-0]    ✓ cerrar sesión vuelve al inicio de sesión
[app-release.apk Android #0-0]    ✓ con una contraseña incorrecta muestra el error y no entra
[app-release.apk Android #0-0]    ✓ inicia sesión con la cuenta creada
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] 5 passing (39.6s)
------------------------------------------------------------------
[app-release.apk Android #0-1] Running: app-release.apk on Android
[app-release.apk Android #0-1] Session ID: 4ec2fd46-9f70-4fa2-a170-0380848f3d75
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] » specs\smoke.e2e.ts
[app-release.apk Android #0-1] Smoke
[app-release.apk Android #0-1]    ✓ abre la app y, sin sesión, muestra el inicio de sesión
[app-release.apk Android #0-1]
[app-release.apk Android #0-1] 1 passing (5.9s)


Spec Files:	 2 passed, 2 total (100% completed) in 00:01:15
```

## Corrida anterior descartada
La corrida `run-20261220-154718-emulator-5554-1` (mismo APK) falló en los 6 tests: las capturas de `afterTest` muestran el diálogo del sistema "System UI isn't responding" sobre la pantalla de login. El emulador estaba con render por software (`-gpu` por defecto) y recién terminado un build de 28 minutos. Se repitió con arranque en frío, `-gpu host` y animaciones desactivadas, sin cambiar código.

La cuenta creada por el flujo 1 se elimina a mano desde el panel de Supabase (Authentication > Users).
