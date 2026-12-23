# Evidencia fase 9

Fecha: 2026-12-21

## Resumen

| Área | Resultado |
|---|---|
| Commit | `main` en `396d769` (`Merge pull request #24 from CrisBustosE/fix/phase-8-a11y-followup`), fusionado en `test/phase-9-final` (`b3d472d`). |
| Revisiones estáticas y pruebas | lint, tipos, Jest, RLS y tipos de `e2e/` en verde. |
| `npm audit --omit=dev` | 30 vulnerabilidades: 0 críticas, 11 altas, 19 moderadas, 0 bajas. Las altas se corrigieron después: ver [Corrección posterior: plist](#corrección-posterior-plist). |
| APK release | 99.281.391 bytes, 4 ABI, sha256 `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277`. |
| E2E | `Spec Files: 7 passed, 7 total`, 33/33 tests, arranque en frío, mismo sha256 antes y después. |

Esta es la corrida válida. La del 21 sobre `cab27c7`, sin el #24, queda al final en "Corrida anterior".

## Commit
`git fetch origin` y, en `test/phase-9-final`, `git merge origin/main --no-edit`, sin conflictos (`b3d472d`). `origin/main` está en `396d769`, que incluye el PR #24 (correcciones de accesibilidad de la fase 8). `git diff origin/main -- app components hooks services domain lib constants` sale vacío: el código de la app es el de `main`. En la corrida, la rama solo se diferenciaba de `main` en `docs/5_MVP.md` y en este archivo; el cambio de `package.json` es posterior (ver [Corrección posterior: plist](#corrección-posterior-plist)).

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

Las 11 altas vienen de un solo aviso, GHSA-rwwr-mcmf-whxp (`plist` < 5.0.1, recursión en el parser de plist binario), por la cadena expo → @expo/config-plugins → xcode → simple-plist → plist. Es código de configuración de iOS que corre en el PC durante el prebuild; no se incluye en el APK. npm solo propone bajar a expo@52 (cambio mayor), así que en esta corrida se documentó. Después se corrigió con `overrides`: ver [Corrección posterior: plist](#corrección-posterior-plist). Las moderadas vienen de glob y minimatch, usados por Expo CLI y Jest, también solo en desarrollo.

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

## Prueba manual del GPS
Hecha el 2026-12-22 con el APK de esta corrida (mismo sha256), en el emulador `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, con TalkBack apagado y `location_mode` en 3. En un evento nuevo se tocó "Usar mi ubicación actual".

Posición simulada: Coquimbo, latitud -29.95 y longitud -71.34, con `adb emu geo fix -71.34 -29.95` cada 2 segundos.

| Intento | Permiso de ubicación | Resultado |
|---|---|---|
| 1 | Solo aproximada (`ACCESS_COARSE_LOCATION`), aceptada en el diálogo del sistema | A los 17,6 s, "No se pudo obtener tu ubicación. Inténtalo de nuevo." |
| 2 | Precisa y aproximada (`ACCESS_FINE_LOCATION` concedido con `pm grant`, solo para este diagnóstico) | A los 17,4 s, el mismo aviso |

- En `dumpsys location`, los proveedores GPS y fused estaban en `ProviderRequest[OFF]`: justo después del primer intento y en las tres muestras tomadas durante la espera del segundo.
- En el mismo emulador y con la misma posición simulada, Google Maps sí obtuvo la posición y mostró el punto azul en Coquimbo.
- Causa probable, no comprobada: la app pide la posición con precisión `Balanced`, que depende de la ubicación por red, y en este emulador el proveedor de red no tenía ninguna posición.

Logs, en `e2e/logs/`:

- Intento 1: `screen-20261222-205149-emulator-5554-gps.png`, `logcat-20261222-205149-emulator-5554-gps.log`, `dumpsys-location-20261222-205149-emulator-5554-gps.log`
- Intento 2: `screen-20261222-205434-emulator-5554-gps-A.png`, `logcat-20261222-205434-emulator-5554-gps-A.log`, `dumpsys-location-20261222-205434-emulator-5554-gps-A.log`
- Google Maps: `screen-20261222-205602-emulator-5554-gps-maps.png`

## Salidas clave
Líneas copiadas tal cual de los logs de la corrida válida (`e2e/logs/`, no se versionan).

### Jest
`e2e/logs/check-20261221-222616-jest.log`:

```text
Test Suites: 29 passed, 29 total
Tests:       249 passed, 249 total
Snapshots:   0 total
Time:        42.42 s
Ran all test suites.
```

### RLS
`e2e/logs/check-20261221-222616-rls.log`:

```text
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        6.315 s
Ran all test suites.
```

### `npm audit --omit=dev`
`e2e/logs/check-20261221-222616-audit.log`:

```text
30 vulnerabilities (19 moderate, 11 high)
```

### Build
`e2e/logs/gradle-20261221-223335-1.log`:

```text
BUILD SUCCESSFUL in 1h 7m 47s
684 actionable tasks: 684 executed
```

### APK
Tamaño, sha256 y la primera biblioteca de cada ABI. `e2e/logs/apk-20261221-234128.log`:

```text
-rwxrwxrwx 1 somebody somegroup 99281391 Dec 21 23:41 android/app/build/outputs/apk/release/app-release.apk
99281391
Algorithm : SHA256
Hash      : 45D46FD728BCD320F29CEAC9808E6E545CFA6D4D26383DC2E5F14E30D2EEB277
Path      : C:\dev\asisto\android\app\build\outputs\apk\release\app-release.apk
lib/arm64-v8a/libappmodules.so
lib/armeabi-v7a/libappmodules.so
lib/x86/libappmodules.so
lib/x86_64/libappmodules.so
```

### sha256 del APK instalado, antes y después
`e2e/logs/install-20261221-234730-emulator-5554-10.log`:

```text
== npm --prefix e2e run apk:hash (antes)
2026-12-22T02:47:43.884Z emulator-5554 com.asisto.app sha256=45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277
== 2026-12-21T23:56:49-03:00 npm --prefix e2e run apk:hash (después)
2026-12-22T02:56:50.755Z emulator-5554 com.asisto.app sha256=45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277
```

### Pruebas E2E
`e2e/logs/run-20261221-234753-emulator-5554-10.log`:

```text
[app-release.apk Android #0-0] » specs\attendance.e2e.ts
[app-release.apk Android #0-0] Flujo 3 · Estado de asistencia
[app-release.apk Android #0-0]    ✓ antes del inicio ofrece Sin respuesta, Asistiré y Cancelado
[app-release.apk Android #0-0]    ✓ elegir Asistiré se ve en la lista y se conserva al reabrir la app
[app-release.apk Android #0-0]    ✓ después del inicio pregunta ¿Asististe? y solo ofrece Asistí, No asistí y Cancelado
[app-release.apk Android #0-0]    ✓ responder Asistí cierra la pregunta y queda en la lista
[app-release.apk Android #0-0]    ✓ Cancelado se puede elegir siempre y queda en la lista
[app-release.apk Android #0-0] 5 passing (1m 1.7s)
[app-release.apk Android #0-1] » specs\auth.e2e.ts
[app-release.apk Android #0-1] Flujo 1 · Cuenta y sesión
[app-release.apk Android #0-1]    ✓ registra una cuenta nueva y entra al calendario
[app-release.apk Android #0-1]    ✓ la sesión sigue activa al cerrar y volver a abrir la app
[app-release.apk Android #0-1]    ✓ cerrar sesión vuelve al inicio de sesión
[app-release.apk Android #0-1]    ✓ con una contraseña incorrecta muestra el error y no entra
[app-release.apk Android #0-1]    ✓ inicia sesión con la cuenta creada
[app-release.apk Android #0-1] 5 passing (43.1s)
[app-release.apk Android #0-2] » specs\calendar.e2e.ts
[app-release.apk Android #0-2] Flujo 4 · Calendario del dispositivo
[app-release.apk Android #0-2]    ✓ exporta el evento con el diálogo real de permiso y lo deja en el calendario
[app-release.apk Android #0-2]    ✓ cancelar el evento agrega el prefijo "Cancelado: " en el calendario
[app-release.apk Android #0-2]    ✓ importa eventos del calendario y no los ofrece otra vez
[app-release.apk Android #0-2] 3 passing (55.8s)
[app-release.apk Android #0-3] » specs\events.e2e.ts
[app-release.apk Android #0-3] Flujo 2 · Crear, editar y eliminar un evento
[app-release.apk Android #0-3]    ✓ sin título no guarda y muestra el error del campo
[app-release.apk Android #0-3]    ✓ crea un evento y aparece en la lista del día
[app-release.apk Android #0-3]    ✓ abre el detalle con los datos guardados
[app-release.apk Android #0-3]    ✓ edita el título y el detalle muestra el cambio
[app-release.apk Android #0-3]    ✓ cancelar en el diálogo no elimina el evento
[app-release.apk Android #0-3]    ✓ confirmar elimina el evento y vuelve a la lista sin él
[app-release.apk Android #0-3] 6 passing (47.5s)
[app-release.apk Android #0-4] » specs\permissions.e2e.ts
[app-release.apk Android #0-4] Flujo 6 · Permiso de ubicación denegado
[app-release.apk Android #0-4]    ✓ no pide el permiso al abrir la app ni el formulario
[app-release.apk Android #0-4]    ✓ "Ahora no" cierra la explicación sin abrir el diálogo del sistema
[app-release.apk Android #0-4]    ✓ al negarlo en el diálogo del sistema avisa con la acción "Ajustes"
[app-release.apk Android #0-4]    ✓ tras el segundo rechazo queda bloqueado: avisa al instante, sin diálogos
[app-release.apk Android #0-4]    ✓ "Ajustes" abre los ajustes del sistema y al volver sigue el formulario
[app-release.apk Android #0-4]    ✓ sin permiso, la búsqueda asigna la ubicación y el evento se guarda
[app-release.apk Android #0-4] Flujo 6 · Permiso de calendario denegado
[app-release.apk Android #0-4]    ✓ "Ahora no" cierra la explicación sin abrir el diálogo del sistema
[app-release.apk Android #0-4]    ✓ al negarlo en el diálogo del sistema avisa con "Ajustes" y el evento no se exporta
[app-release.apk Android #0-4]    ✓ tras el segundo rechazo queda bloqueado: avisa al instante, sin diálogos
[app-release.apk Android #0-4]    ✓ sin permiso, la pantalla Importar avisa sin diálogos y se puede volver
[app-release.apk Android #0-4] 10 passing (2m 28.2s)
[app-release.apk Android #0-5] » specs\smoke.e2e.ts
[app-release.apk Android #0-5] Smoke
[app-release.apk Android #0-5]    ✓ abre la app y, sin sesión, muestra el inicio de sesión
[app-release.apk Android #0-5] 1 passing (10.6s)
[app-release.apk Android #0-6] » specs\weather.e2e.ts
[app-release.apk Android #0-6] Flujo 5 · Ubicación por búsqueda y clima
[app-release.apk Android #0-6]    ✓ busca una comuna, la asigna y guarda el evento
[app-release.apk Android #0-6]    ✓ el detalle muestra el pronóstico con la atribución
[app-release.apk Android #0-6]    ✓ al quitar la ubicación, el detalle pide añadir una
[app-release.apk Android #0-6] 3 passing (38.9s)
Spec Files:	 7 passed, 7 total (100% completed) in 00:08:26
```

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

## Corrección posterior: plist
Después de la corrida válida se forzó `plist` 5.0.1 con `overrides` en `package.json`, y `npm audit --omit=dev` pasó de 11 altas a 0. Quedan 20 moderadas, de glob y minimatch.

No se recompiló el APK: al comparar con y sin el cambio, el proyecto Android generado por prebuild y el bundle JavaScript salieron idénticos. El APK y la corrida E2E de arriba siguen siendo los válidos.

La comparación se hizo el 2026-12-22 en un entorno Linux aparte, no en el equipo de la corrida. Salida guardada:

```text
Comparacion con y sin overrides plist=5.0.1
Base: 396d769 (main). Node v22.23.5, Linux x86_64. .env con valores ficticios en ambos casos.

== expo prebuild --platform android --clean --no-install: sha256 de cada archivo de android/
sin override: 54 archivos, sha256 de la lista 6c1f0be4847c36da71167440fc16427052025ec6be7be4698c447a45de664a25
con override: 54 archivos, sha256 de la lista 6c1f0be4847c36da71167440fc16427052025ec6be7be4698c447a45de664a25
diff: sin diferencias

== expo export:embed --platform android --dev false --minify false: bundle JavaScript
sin override: 11270650 bytes, sha256 87522616751d3bdcac74220f2c433e0240176e4794d9d0e4230edbace792b374
con override: 11270650 bytes, sha256 87522616751d3bdcac74220f2c433e0240176e4794d9d0e4230edbace792b374
cmp: sin diferencias
```

Revisiones repetidas con el cambio el 2026-12-22, después de `npm ci`. `npx tsc --noEmit` terminó sin errores y sin salida (`e2e/logs/check-20261222-195739-tsc.log`, 0 bytes).

`e2e/logs/check-20261222-195739-npm-ci.log`:

```text
added 1393 packages in 4m
```

`e2e/logs/check-20261222-195739-lint.log`:

```text
> asisto@1.0.0 lint
> eslint .
```

`e2e/logs/check-20261222-195739-jest.log`:

```text
Test Suites: 29 passed, 29 total
Tests:       249 passed, 249 total
Snapshots:   0 total
Time:        74.618 s
Ran all test suites.
```

`e2e/logs/check-20261222-195739-rls.log`:

```text
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        6.288 s
Ran all test suites.
```

`e2e/logs/check-20261222-195739-audit.log`:

```text
20 moderate severity vulnerabilities
```

### `npm audit` con dependencias de desarrollo
`e2e/logs/check-20261222-205759-audit-dev.log`:

```text
25 vulnerabilities (20 moderate, 5 high)
```

Las 5 altas vienen de un solo aviso en `parse5` (GHSA-wp8c-jm64-5g84), por jest-expo → jest-environment-jsdom → jsdom. Solo se usa al ejecutar las pruebas y no va dentro del APK. npm solo propone bajar jest-expo a la versión 47 (cambio mayor), así que se documenta sin bloquear.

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
