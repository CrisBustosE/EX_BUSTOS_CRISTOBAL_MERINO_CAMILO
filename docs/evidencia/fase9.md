# Evidencia fase 9

Fecha: 2026-12-21

## Resumen

| Área | Resultado |
|---|---|
| Commit | `main` en `cab27c7` (`Merge pull request #23 from CrisBustosE/docs/report-design-scope`), rama `test/phase-9-final`. |
| Revisiones estáticas y pruebas | lint, tipos, Jest, RLS y tipos de `e2e/` en verde. |
| `npm audit --omit=dev` | 30 vulnerabilidades: 0 críticas, 11 altas, 19 moderadas, 0 bajas. |
| APK release | 99.277.423 bytes, 4 ABI, sha256 `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb`. |
| E2E | `Spec Files: 7 passed, 7 total`, 33/33 tests, arranque en frío, mismo sha256 antes y después. |

## Commit
`git fetch origin`, `git switch main`, `git pull --ff-only`: árbol limpio, `main` en `cab27c7`. Se esperaba `42470b6`. Después de ese commit se fusionó el PR #23 (`f347b39`, `docs: add UI design and scope sections to report`), que solo cambia `README.md` (+75 líneas). El código probado es el mismo de `42470b6`.

## Revisiones estáticas y pruebas
Después de `npm ci` (1393 paquetes). Logs: `e2e/logs/check-20261221-204220-<nombre>.log`.

| Comando | Resultado |
|---|---|
| `npm run lint` | Sin errores ni advertencias. |
| `npx tsc --noEmit` | Sin errores. |
| `npx jest` | 29 suites, 249 pruebas en verde. |
| `npm run test:rls` (`.env.test`) | 1 suite, 11 pruebas en verde. |
| `npm --prefix e2e run typecheck` | Sin errores. |

## `npm audit --omit=dev`

| Severidad | Cantidad |
|---|---|
| Crítica | 0 |
| Alta | 11 |
| Moderada | 19 |
| Baja | 0 |
| **Total** | **30** |

Las 11 altas vienen de un solo aviso, GHSA-rwwr-mcmf-whxp (`plist` < 5.0.1, recursión en el parser de plist binario), por la cadena expo → @expo/config-plugins → xcode → simple-plist → plist. Es código de configuración de iOS que corre en el PC durante el prebuild; no se incluye en el APK. npm solo propone bajar a expo@52 (cambio mayor), así que se acepta y se documenta. Las moderadas vienen de glob y minimatch, usados por Expo CLI y Jest, también solo en desarrollo.

Log: `e2e/logs/check-20261221-204220-audit.log` (y `-audit-json.log`).

## APK release
- `npx expo prebuild --platform android --clean` (`e2e/logs/prebuild-20261221-204356.log`); `android/gradle.properties` trae `reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64`.
- `gradlew assembleRelease`, sin `-PreactNativeArchitectures`.
  - Primer intento (`e2e/logs/gradle-20261221-204410-1.log`): lo cortó el límite de 60 minutos de la herramienta que lanzaba el comando, durante `:app:buildCMakeRelWithDebInfo[x86_64]`. Gradle no informó ningún error ni "extremely loaded".
  - Segundo intento, sin cambios (`e2e/logs/gradle-20261221-214422-2.log`): `BUILD SUCCESSFUL in 11m 11s`, `684 actionable tasks: 74 executed, 610 up-to-date`.

Medición en `e2e/logs/apk-20261221-215538.log`:

| Dato | Valor |
|---|---|
| Archivo | `android/app/build/outputs/apk/release/app-release.apk` |
| Tamaño | 99.277.423 bytes (94,7 MiB) |
| sha256 (`Get-FileHash`) | `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb` |
| ABI (`tar -tf app-release.apk \| findstr "lib/"`) | `lib/arm64-v8a`, `lib/armeabi-v7a`, `lib/x86` y `lib/x86_64`, con 24 bibliotecas `.so` cada una (96 en total) |

## Arranque en frío
Log: `e2e/logs/boot-20261221-215924-emulator-5554.log`; captura: `e2e/logs/screen-20261221-215924-emulator-5554-boot.png`.

- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play, emulador 37.3.10.0. No había ninguno abierto antes.
- `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`: `Boot completed in 74457 ms`.
- A los 2 minutos había un "Application Not Responding: com.android.systemui" en primer plano (load average 26,98). En el logcat aparecían dos `am_anr`: `com.android.systemui` y `com.google.android.inputmethod.latin`, los dos de antes de instalar la app. Se cerró con "Wait" (`android:id/aerr_wait`), igual que en `e2e-flujos-2-5.md` y `e2e-flujo-3.md`.
- 2 minutos después: el foco estaba en el launcher, no había ventana ni texto "isn't responding", no hubo `am_anr` nuevos (2 en total desde el arranque) y el load average era 2,84.
- Ajustes: `window_animation_scale`, `transition_animation_scale` y `animator_duration_scale` en 0. `font_scale=1.0`. TalkBack apagado: `accessibility_enabled=0`, `enabled_accessibility_services=null`, `touch_exploration_enabled=0` y `Enabled services:{}` en `dumpsys accessibility`.

## Corrida E2E final
- Versiones: Appium 3.9.1, driver UiAutomator2 8.7.3 (`APPIUM_HOME` en `e2e/.appium`), WebdriverIO 9.32.0.
- Antes de la corrida, `adb uninstall com.asisto.app` y `adb install` del APK de arriba (`Success` en ambos).
- Log de la corrida: `e2e/logs/run-20261221-220226-emulator-5554-9.log`.
- Logcat: `e2e/logs/logcat-20261221-220226-emulator-5554-9.log`, sin `FATAL EXCEPTION` ni `ANR in`.
- Instalación y sha256: `e2e/logs/install-20261221-220206-emulator-5554-9.log`.

| Momento | sha256 (`npm --prefix e2e run apk:hash`) |
|---|---|
| Antes (01:02:14 UTC) | `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb` |
| Después (01:09:37 UTC) | `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb` |

Los dos coinciden con el `Get-FileHash` del APK compilado.

| Spec | Flujo | Resultado | Tiempo |
|---|---|---|---|
| `smoke.e2e.ts` | Smoke | 1/1 | 3,8 s |
| `auth.e2e.ts` | Flujo 1 · Cuenta y sesión | 5/5 | 33,3 s |
| `events.e2e.ts` | Flujo 2 · Crear, editar y eliminar un evento | 6/6 | 37,4 s |
| `attendance.e2e.ts` | Flujo 3 · Estado de asistencia | 5/5 | 49,2 s |
| `calendar.e2e.ts` | Flujo 4 · Calendario del dispositivo | 3/3 | 45,1 s |
| `weather.e2e.ts` | Flujo 5 · Ubicación por búsqueda y clima | 3/3 | 43,2 s |
| `permissions.e2e.ts` | Flujo 6 · Permisos de ubicación (6) y calendario (4) denegados | 10/10 | 1 min 56 s |
| **Total** | | **33/33** | `Spec Files: 7 passed, 7 total (100% completed) in 00:06:38` |

No hubo fallos, así que `afterTest` no guardó capturas ni page source.

La app queda instalada en el emulador con este APK.

## Logs
Todos están en `e2e/logs/` y no se versionan.

- `check-20261221-204220-{lint,tsc,jest,rls,e2e-typecheck,audit,audit-json}.log`
- `prebuild-20261221-204356.log`
- `gradle-20261221-204410-1.log`, `gradle-20261221-214422-2.log`
- `apk-20261221-215538.log`
- `boot-20261221-215924-emulator-5554.log`, `screen-20261221-215924-emulator-5554-boot.png`
- `install-20261221-220206-emulator-5554-9.log`
- `run-20261221-220226-emulator-5554-9.log`
- `logcat-20261221-220226-emulator-5554-9.log`
