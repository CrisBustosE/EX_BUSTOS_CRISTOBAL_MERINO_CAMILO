# Evidencia fase 9

Fecha: 2026-12-21

## Resumen

| Área | Resultado |
|---|---|
| Commit | `main` en `396d769` (`Merge pull request #24 from CrisBustosE/fix/phase-8-a11y-followup`), fusionado en `test/phase-9-final` (`b3d472d`). |
| Revisiones estáticas y pruebas | lint, tipos, Jest, RLS y tipos de `e2e/` en verde. |
| `npm audit --omit=dev` | 30 vulnerabilidades: 0 críticas, 11 altas, 19 moderadas, 0 bajas. |
| APK release | 99.281.391 bytes, 4 ABI, sha256 `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277`. |
| E2E | `Spec Files: 7 passed, 7 total`, 33/33 tests, arranque en frío, mismo sha256 antes y después. |

Esta es la corrida válida. La del 21 sobre `cab27c7`, sin el #24, queda al final en "Corrida anterior".

## Commit
`git fetch origin` y, en `test/phase-9-final`, `git merge origin/main --no-edit`, sin conflictos (`b3d472d`). `origin/main` está en `396d769`, que incluye el PR #24 (correcciones de accesibilidad de la fase 8). `git diff origin/main -- app components hooks services domain lib constants` sale vacío: el código de la app es el de `main`. La rama solo se diferencia de `main` en `docs/5_MVP.md` y en este archivo.

## Revisiones estáticas y pruebas
Después de `npm ci` (1393 paquetes). Logs: `e2e/logs/check-20261221-222616-<nombre>.log`.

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

Log: `e2e/logs/check-20261221-222616-audit.log` (y `-audit-json.log`).

## APK release
- `npx expo prebuild --platform android --clean` (`e2e/logs/prebuild-20261221-223324.log`); `android/gradle.properties` trae `reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64`.
- `gradlew assembleRelease`, sin `-PreactNativeArchitectures`, en un solo intento (`e2e/logs/gradle-20261221-223335-1.log`): `BUILD SUCCESSFUL in 1h 7m 47s`, `684 actionable tasks: 684 executed`.

Medición en `e2e/logs/apk-20261221-234128.log`:

| Dato | Valor |
|---|---|
| Archivo | `android/app/build/outputs/apk/release/app-release.apk` |
| Tamaño | 99.281.391 bytes (94,7 MiB) |
| sha256 (`Get-FileHash`) | `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277` |
| ABI (`tar -tf app-release.apk \| findstr "lib/"`) | `lib/arm64-v8a`, `lib/armeabi-v7a`, `lib/x86` y `lib/x86_64`, con 24 bibliotecas `.so` cada una (96 en total) |

## Arranque en frío
Log: `e2e/logs/boot-20261221-234504-emulator-5554.log`; captura: `e2e/logs/screen-20261221-234504-emulator-5554-boot.png`.

- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play, emulador 37.3.10.0. Se cerró el de la corrida anterior (`adb emu kill`) antes del build.
- `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`: `Boot completed in 83699 ms`.
- A los 2 minutos había un "Application Not Responding: com.android.systemui" en primer plano (load average 19,81). En el logcat había tres `am_anr`: `com.android.systemui`, `com.google.android.gms` y `com.google.android.as`, los tres de antes de instalar la app. Se cerró con "Wait" (`android:id/aerr_wait`).
- 2 minutos después: el foco estaba en el launcher, no había ventana ni texto "isn't responding", no hubo `am_anr` nuevos (3 en total desde el arranque) y el load average era 2,54.
- Ajustes: `window_animation_scale`, `transition_animation_scale` y `animator_duration_scale` en 0. `font_scale=1.0`. TalkBack apagado: `accessibility_enabled=0`, `enabled_accessibility_services=null`, `touch_exploration_enabled=0` y `Enabled services:{}` en `dumpsys accessibility`.

## Corrida E2E final
- Versiones: Appium 3.9.1, driver UiAutomator2 8.7.3 (`APPIUM_HOME` en `e2e/.appium`), WebdriverIO 9.32.0.
- Antes de la corrida, `adb uninstall com.asisto.app` y `adb install` del APK de arriba (`Success` en ambos).
- Log de la corrida: `e2e/logs/run-20261221-234753-emulator-5554-10.log`.
- Logcat: `e2e/logs/logcat-20261221-234753-emulator-5554-10.log`, sin `FATAL EXCEPTION` ni `ANR in`.
- Instalación y sha256: `e2e/logs/install-20261221-234730-emulator-5554-10.log`.

| Momento | sha256 (`npm --prefix e2e run apk:hash`) |
|---|---|
| Antes (02:47:43 UTC) | `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277` |
| Después (02:56:50 UTC) | `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277` |

Los dos coinciden con el `Get-FileHash` del APK compilado.

| Spec | Flujo | Resultado | Tiempo |
|---|---|---|---|
| `smoke.e2e.ts` | Smoke | 1/1 | 10,6 s |
| `auth.e2e.ts` | Flujo 1 · Cuenta y sesión | 5/5 | 43,1 s |
| `events.e2e.ts` | Flujo 2 · Crear, editar y eliminar un evento | 6/6 | 47,5 s |
| `attendance.e2e.ts` | Flujo 3 · Estado de asistencia | 5/5 | 1 min 1,7 s |
| `calendar.e2e.ts` | Flujo 4 · Calendario del dispositivo | 3/3 | 55,8 s |
| `weather.e2e.ts` | Flujo 5 · Ubicación por búsqueda y clima | 3/3 | 38,9 s |
| `permissions.e2e.ts` | Flujo 6 · Permisos de ubicación (6) y calendario (4) denegados | 10/10 | 2 min 28,2 s |
| **Total** | | **33/33** | `Spec Files: 7 passed, 7 total (100% completed) in 00:08:26` |

No hubo fallos, así que `afterTest` no guardó capturas ni page source.

La app queda instalada en el emulador con este APK.

## Logs
Todos están en `e2e/logs/` y no se versionan.

- `check-20261221-222616-{npm-ci,lint,tsc,jest,rls,e2e-typecheck,audit,audit-json}.log`
- `prebuild-20261221-223324.log`
- `gradle-20261221-223335-1.log`
- `apk-20261221-234128.log`
- `boot-20261221-234504-emulator-5554.log`, `screen-20261221-234504-emulator-5554-boot.png`
- `install-20261221-234730-emulator-5554-10.log`
- `run-20261221-234753-emulator-5554-10.log`
- `logcat-20261221-234753-emulator-5554-10.log`

## Corrida anterior (sobre cab27c7, sin el #24)
Hecha el 2026-12-21 sobre `main` en `cab27c7` (`Merge pull request #23`, que después de `42470b6` solo cambió `README.md`). Fue reemplazada porque el PR #24 cambió código de la app.

| Área | Resultado |
|---|---|
| Revisiones estáticas y pruebas | lint y tsc sin errores; Jest 29 suites, 249 pruebas; RLS 1 suite, 11 pruebas; typecheck de `e2e/` sin errores (`e2e/logs/check-20261221-204220-<nombre>.log`). |
| `npm audit --omit=dev` | Los mismos 30 (0 críticas, 11 altas, 19 moderadas, 0 bajas). |
| APK | 99.277.423 bytes, 4 ABI con 24 `.so` cada una, sha256 `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb` (`e2e/logs/apk-20261221-215538.log`). |
| Build | El primer `gradlew assembleRelease` lo cortó el límite de 60 minutos de la herramienta (`gradle-20261221-204410-1.log`), sin error de Gradle. El segundo, sin cambios: `BUILD SUCCESSFUL in 11m 11s` (`gradle-20261221-214422-2.log`). |
| Arranque en frío | `Boot completed in 74457 ms`; "Not Responding" de `com.android.systemui` cerrado con "Wait", sin `am_anr` nuevos en los 2 minutos siguientes (`boot-20261221-215924-emulator-5554.log`). |
| E2E | 33/33 en 7 specs, `Spec Files: 7 passed, 7 total (100% completed) in 00:06:38`; logcat sin `FATAL EXCEPTION` ni `ANR in`. |
| sha256 instalado | Antes y después: `f8c44c0bb218001c9608a0cf1a7de740ba2346a421f10a0d319c0a3bd66aaefb`. |
| Logs | `run-20261221-220226-emulator-5554-9.log`, `logcat-20261221-220226-emulator-5554-9.log`, `install-20261221-220206-emulator-5554-9.log`. |
