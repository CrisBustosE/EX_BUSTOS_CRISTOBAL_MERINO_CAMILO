# Evidencia fase 9

Fecha: 2026-12-22

## Resumen

| Área | Resultado |
|---|---|
| Commit | `deed7b3` en `fix/gps-accuracy`: `main` en `396d769`, más el arreglo del GPS (`0aefb60`) y las ramas de los PR #25 y #26. |
| Revisiones estáticas y pruebas | lint, tipos, Jest (251), RLS (11) y tipos de `e2e/` en verde. |
| `npm audit --omit=dev` | 20 vulnerabilidades: 0 críticas, 0 altas, 20 moderadas, 0 bajas. |
| APK release | 99.282.383 bytes, 4 ABI, sha256 `05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642`. |
| E2E | `Spec Files: 7 passed, 7 total`, 33/33 tests, arranque en frío, mismo sha256 antes y después. |
| GPS (manual) | Con la ubicación precisa funciona; con la aproximada falla en el emulador (ver [Prueba manual del GPS](#prueba-manual-del-gps)). |

Esta es la corrida válida. Las dos del 2026-12-21, reemplazadas porque después cambió el código de la app, quedan al final.

## Commit
`fix/gps-accuracy` sale de `origin/main` (`396d769`). Sobre el arreglo (`0aefb60`) se fusionaron `origin/test/phase-9-final` (`cbd870e`) y `origin/docs/report-testing` (`db55c0c`), sin conflictos. Frente a `main`, el código de la app solo cambia en `services/deviceLocation.ts`; `package.json` agrega el `overrides` de `plist` (ver [Corrección de plist](#corrección-de-plist)).

## Revisiones estáticas y pruebas
Después de `npm ci` (1393 paquetes). Logs: `e2e/logs/check-20261222-215740-<nombre>.log`.

| Comando | Resultado |
|---|---|
| `npm run lint` | Sin errores ni advertencias. |
| `npx tsc --noEmit` | Sin errores. |
| `npx jest` | 29 suites, 251 pruebas en verde. |
| `npm run test:rls` (`.env.test`) | 1 suite, 11 pruebas en verde. |
| `npm --prefix e2e run typecheck` | Sin errores. |

## `npm audit --omit=dev`

| Severidad | Cantidad |
|---|---|
| Crítica | 0 |
| Alta | 0 |
| Moderada | 20 |
| Baja | 0 |
| **Total** | **20** |

Las moderadas vienen de glob y minimatch, usados por herramientas de compilación y prueba que no van dentro del APK.

Log: `e2e/logs/check-20261222-215740-audit.log` (y `-audit-json.log`).

## APK release
- `npx expo prebuild --platform android --clean` (`e2e/logs/prebuild-20261222-220419.log`); `android/gradle.properties` trae `reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64`. Un primer intento (`prebuild-20261222-220407.log`) no pudo borrar `android/` porque otro proceso del equipo tenía abierto el APK; se cerró y se repitió sin cambios.
- `gradlew assembleRelease`, sin `-PreactNativeArchitectures`, en un solo intento (`e2e/logs/gradle-20261222-220428-1.log`): `BUILD SUCCESSFUL in 1h 10m 39s`, `684 actionable tasks: 684 executed`.

Medición en `e2e/logs/apk-20261222-231520.log`:

| Dato | Valor |
|---|---|
| Archivo | `android/app/build/outputs/apk/release/app-release.apk` |
| Tamaño | 99.282.383 bytes (94.7 MiB) |
| sha256 (`Get-FileHash`) | `05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642` |
| ABI (`tar -tf app-release.apk \| findstr "lib/"`) | `lib/arm64-v8a`, `lib/armeabi-v7a`, `lib/x86` y `lib/x86_64`, con 24 bibliotecas `.so` cada una (96 en total) |

## Arranque en frío
Log: `e2e/logs/boot-20261222-232836-emulator-5554.log`; captura: `e2e/logs/screen-20261222-232836-emulator-5554-boot.png`.

- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play, emulador 37.3.10.0.
- En un primer arranque, "System UI isn't responding" siguió apareciendo aunque la carga ya era baja (`e2e/logs/boot-20261222-231706-emulator-5554.log`). Se cerró el emulador, se detuvo el daemon de Gradle y se arrancó otra vez en frío, antes de instalar la app.
- `emulator -avd Medium_Phone_API_37.0 -no-snapshot-load -gpu host`: `Boot completed in 63663 ms`. Se esperó a que la carga bajara de 3, con al menos 2 minutos sin avisos: no hubo ventanas "Not Responding" ni `am_anr`.
- Ajustes: `window_animation_scale`, `transition_animation_scale` y `animator_duration_scale` en 0. `font_scale=1.0`. TalkBack apagado: `accessibility_enabled=0`, `enabled_accessibility_services=null`, `touch_exploration_enabled=0` y `Enabled services:{}` en `dumpsys accessibility`.

## Corrida E2E final
- Versiones: Appium 3.9.1, driver UiAutomator2 8.7.3 (`APPIUM_HOME` en `e2e/.appium`), WebdriverIO 9.32.0.
- Antes de la corrida, `adb uninstall com.asisto.app` y `adb install` del APK de arriba (`Success` en ambos).
- Log de la corrida: `e2e/logs/run-20261222-233400-emulator-5554-11.log`.
- Logcat: `e2e/logs/logcat-20261222-233400-emulator-5554-11.log`, sin `FATAL EXCEPTION` ni `ANR in`.
- Instalación y sha256: `e2e/logs/install-20261222-233344-emulator-5554-11.log`.

| Momento | sha256 (`npm --prefix e2e run apk:hash`) |
|---|---|
| Antes (02:33:57 UTC) | `05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642` |
| Después (02:41:22 UTC) | `05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642` |

Los dos coinciden con el `Get-FileHash` del APK compilado.

| Spec | Flujo | Resultado | Tiempo |
|---|---|---|---|
| `smoke.e2e.ts` | Smoke | 1/1 | 6,3 s |
| `auth.e2e.ts` | Flujo 1 · Cuenta y sesión | 5/5 | 44,6 s |
| `events.e2e.ts` | Flujo 2 · Crear, editar y eliminar un evento | 6/6 | 38 s |
| `attendance.e2e.ts` | Flujo 3 · Estado de asistencia | 5/5 | 48,6 s |
| `calendar.e2e.ts` | Flujo 4 · Calendario del dispositivo | 3/3 | 48,9 s |
| `weather.e2e.ts` | Flujo 5 · Ubicación por búsqueda y clima | 3/3 | 36,7 s |
| `permissions.e2e.ts` | Flujo 6 · Permisos de ubicación (6) y calendario (4) denegados | 10/10 | 1 min 52,8 s |
| **Total** | | **33/33** | `Spec Files: 7 passed, 7 total (100% completed) in 00:06:51` |

No hubo fallos, así que `afterTest` no guardó capturas ni page source.

## Prueba manual del GPS
Hecha el 2026-12-22 en el emulador `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, con TalkBack apagado y `location_mode` en 3. En un evento nuevo se tocó "Usar mi ubicación actual".

Posición simulada: Coquimbo, latitud -29.95 y longitud -71.34, con `adb emu geo fix -71.34 -29.95` cada 2 segundos. Los tiempos se cuentan desde que se acepta el permiso o, si ya estaba concedido, desde el toque.

### Antes del arreglo: precisión `Balanced`
Con el APK anterior (`45d46fd7…`):

| Intento | Permiso de ubicación | Resultado |
|---|---|---|
| 1 | Solo aproximada (`ACCESS_COARSE_LOCATION`), aceptada en el diálogo del sistema | A los 17,6 s, "No se pudo obtener tu ubicación. Inténtalo de nuevo." |
| 2 | Precisa y aproximada (`ACCESS_FINE_LOCATION` concedido con `pm grant`, solo para este diagnóstico) | A los 17,4 s, el mismo aviso |

- En `dumpsys location`, los proveedores GPS y fused estaban en `ProviderRequest[OFF]`: justo después del primer intento y en las tres muestras tomadas durante la espera del segundo.
- En el mismo emulador y con la misma posición simulada, Google Maps sí obtuvo la posición y mostró el punto azul en Coquimbo.

### Arreglo
`services/deviceLocation.ts` pide ahora precisión `High`. Si no llega una posición nueva, usa la última conocida del sistema, de hasta 10 minutos.

Antes de cada intento se comprobó que Google Maps estuviera cerrado y que los proveedores no tuvieran ninguna posición guardada (`last location=null`):

| APK | Permiso | Resultado | GPS durante la espera |
|---|---|---|---|
| Prueba, solo x86_64 (`2ed1663d…`) | "Precise" | Chip "Coquimbo, Chile" a los 7,8 s como máximo; posición 4,4 s después de pedirla | `HIGH_ACCURACY` |
| **Final (`05ff9453…`)** | "Precise" | Chip "Coquimbo, Chile" a los 7,9 s como máximo; posición 4,5 s después de pedirla | `HIGH_ACCURACY` |
| Prueba, solo x86_64 (`2ed1663d…`) | "Approximate" | A los 17,5 s, "No se pudo obtener tu ubicación. Inténtalo de nuevo." | `OFF` |

- Con el APK final, el evento se guardó y su detalle cargó el clima: Despejado, 19 °C, lluvia 0 %. Capturas: [`fase9-gps-chip.png`](../img/fase9-gps-chip.png) y [`fase9-gps-clima.png`](../img/fase9-gps-clima.png).
- Con "Approximate" falla en el emulador porque Android no enciende el GPS y no hay ubicación por red (`network`, `last location=null`).
- El respaldo de la última posición conocida solo está cubierto por Jest: en estos intentos no había una posición reciente que usar.

Logs, en `e2e/logs/`:

- `Balanced`, intento 1: `screen-20261222-205149-emulator-5554-gps.png`, `logcat-20261222-205149-emulator-5554-gps.log`, `dumpsys-location-20261222-205149-emulator-5554-gps.log`
- `Balanced`, intento 2: `screen-20261222-205434-emulator-5554-gps-A.png`, `logcat-20261222-205434-emulator-5554-gps-A.log`, `dumpsys-location-20261222-205434-emulator-5554-gps-A.log`
- Google Maps: `screen-20261222-205602-emulator-5554-gps-maps.png`
- `High`, "Precise", APK de prueba: `screen-20261222-214316-emulator-5554-gps-precise.png`, `logcat-20261222-214316-emulator-5554-gps-precise.log`, `dumpsys-location-20261222-214316-emulator-5554-gps-precise.log`
- `High`, "Precise", APK final: `screen-20261222-234249-emulator-5554-gps-final-precise.png`, `logcat-20261222-234249-emulator-5554-gps-final-precise.log`, `dumpsys-location-20261222-234249-emulator-5554-gps-final-precise.log`
- `High`, "Approximate", APK de prueba: `screen-20261222-214527-emulator-5554-gps-approx.png`, `logcat-20261222-214527-emulator-5554-gps-approx.log`, `dumpsys-location-20261222-214527-emulator-5554-gps-approx.log`

## Salidas clave
Líneas copiadas tal cual de los logs de la corrida válida (`e2e/logs/`, no se versionan).

### Jest
`e2e/logs/check-20261222-215740-jest.log`:

```text
Test Suites: 29 passed, 29 total
Tests:       251 passed, 251 total
Snapshots:   0 total
Time:        28.395 s
Ran all test suites.
```

### RLS
`e2e/logs/check-20261222-215740-rls.log`:

```text
Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        6.323 s
Ran all test suites.
```

### `npm audit --omit=dev`
`e2e/logs/check-20261222-215740-audit.log`:

```text
20 moderate severity vulnerabilities
```

### Build
`e2e/logs/gradle-20261222-220428-1.log`:

```text
BUILD SUCCESSFUL in 1h 10m 39s
684 actionable tasks: 684 executed
```

### APK
Tamaño, sha256 y la primera biblioteca de cada ABI. `e2e/logs/apk-20261222-231520.log`:

```text
99282383
Algorithm : SHA256
Hash      : 05FF94531F77DEB4AA7ED96246B35AFF285A81C79DD1F0196FDFEF99675AB642
Path      : C:\dev\asisto\android\app\build\outputs\apk\release\app-release.apk
lib/arm64-v8a/libappmodules.so
lib/armeabi-v7a/libappmodules.so
lib/x86/libappmodules.so
lib/x86_64/libappmodules.so
```

### sha256 del APK instalado, antes y después
`e2e/logs/install-20261222-233344-emulator-5554-11.log`:

```text
== npm --prefix e2e run apk:hash (antes)
2026-12-23T02:33:57.463Z emulator-5554 com.asisto.app sha256=05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642
== 2026-12-22T23:41:21-03:00 npm --prefix e2e run apk:hash (después)
2026-12-23T02:41:22.801Z emulator-5554 com.asisto.app sha256=05ff94531f77deb4aa7ed96246b35aff285a81c79dd1f0196fdfef99675ab642
```

### Pruebas E2E
`e2e/logs/run-20261222-233400-emulator-5554-11.log`:

```text
[app-release.apk Android #0-0] » specs\attendance.e2e.ts
[app-release.apk Android #0-0] Flujo 3 · Estado de asistencia
[app-release.apk Android #0-0]    ✓ antes del inicio ofrece Sin respuesta, Asistiré y Cancelado
[app-release.apk Android #0-0]    ✓ elegir Asistiré se ve en la lista y se conserva al reabrir la app
[app-release.apk Android #0-0]    ✓ después del inicio pregunta ¿Asististe? y solo ofrece Asistí, No asistí y Cancelado
[app-release.apk Android #0-0]    ✓ responder Asistí cierra la pregunta y queda en la lista
[app-release.apk Android #0-0]    ✓ Cancelado se puede elegir siempre y queda en la lista
[app-release.apk Android #0-0] 5 passing (48.6s)
[app-release.apk Android #0-1] » specs\auth.e2e.ts
[app-release.apk Android #0-1] Flujo 1 · Cuenta y sesión
[app-release.apk Android #0-1]    ✓ registra una cuenta nueva y entra al calendario
[app-release.apk Android #0-1]    ✓ la sesión sigue activa al cerrar y volver a abrir la app
[app-release.apk Android #0-1]    ✓ cerrar sesión vuelve al inicio de sesión
[app-release.apk Android #0-1]    ✓ con una contraseña incorrecta muestra el error y no entra
[app-release.apk Android #0-1]    ✓ inicia sesión con la cuenta creada
[app-release.apk Android #0-1] 5 passing (44.6s)
[app-release.apk Android #0-2] » specs\calendar.e2e.ts
[app-release.apk Android #0-2] Flujo 4 · Calendario del dispositivo
[app-release.apk Android #0-2]    ✓ exporta el evento con el diálogo real de permiso y lo deja en el calendario
[app-release.apk Android #0-2]    ✓ cancelar el evento agrega el prefijo "Cancelado: " en el calendario
[app-release.apk Android #0-2]    ✓ importa eventos del calendario y no los ofrece otra vez
[app-release.apk Android #0-2] 3 passing (48.9s)
[app-release.apk Android #0-3] » specs\events.e2e.ts
[app-release.apk Android #0-3] Flujo 2 · Crear, editar y eliminar un evento
[app-release.apk Android #0-3]    ✓ sin título no guarda y muestra el error del campo
[app-release.apk Android #0-3]    ✓ crea un evento y aparece en la lista del día
[app-release.apk Android #0-3]    ✓ abre el detalle con los datos guardados
[app-release.apk Android #0-3]    ✓ edita el título y el detalle muestra el cambio
[app-release.apk Android #0-3]    ✓ cancelar en el diálogo no elimina el evento
[app-release.apk Android #0-3]    ✓ confirmar elimina el evento y vuelve a la lista sin él
[app-release.apk Android #0-3] 6 passing (38s)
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
[app-release.apk Android #0-4] 10 passing (1m 52.8s)
[app-release.apk Android #0-5] » specs\smoke.e2e.ts
[app-release.apk Android #0-5] Smoke
[app-release.apk Android #0-5]    ✓ abre la app y, sin sesión, muestra el inicio de sesión
[app-release.apk Android #0-5] 1 passing (6.3s)
[app-release.apk Android #0-6] » specs\weather.e2e.ts
[app-release.apk Android #0-6] Flujo 5 · Ubicación por búsqueda y clima
[app-release.apk Android #0-6]    ✓ busca una comuna, la asigna y guarda el evento
[app-release.apk Android #0-6]    ✓ el detalle muestra el pronóstico con la atribución
[app-release.apk Android #0-6]    ✓ al quitar la ubicación, el detalle pide añadir una
[app-release.apk Android #0-6] 3 passing (36.7s)
Spec Files:	 7 passed, 7 total (100% completed) in 00:06:51
```

## Logs
Todos están en `e2e/logs/` y no se versionan. Los de la prueba del GPS están en su sección.

- `check-20261222-215740-{npm-ci,lint,tsc,jest,rls,e2e-typecheck,audit,audit-json}.log`
- `prebuild-20261222-220419.log`
- `gradle-20261222-220428-1.log`
- `apk-20261222-231520.log`
- `boot-20261222-232836-emulator-5554.log`, `screen-20261222-232836-emulator-5554-boot.png`
- `install-20261222-233344-emulator-5554-11.log`
- `run-20261222-233400-emulator-5554-11.log`
- `logcat-20261222-233400-emulator-5554-11.log`

## Corrección de plist
La corrida anterior, sobre `396d769`, tenía 11 altas de un solo aviso, GHSA-rwwr-mcmf-whxp (`plist` < 5.0.1, recursión en el parser de plist binario), por la cadena expo → @expo/config-plugins → xcode → simple-plist → plist. Es código de configuración de iOS que corre en el PC durante el prebuild; no se incluye en el APK. npm solo proponía bajar a expo@52 (cambio mayor), así que se forzó `plist` 5.0.1 con `overrides` en `package.json` y `npm audit --omit=dev` pasó de 11 altas a 0.

El APK válido ya se compiló con este cambio. Antes de esta corrida se había comprobado que no altera la app: al comparar con y sin el cambio, el proyecto Android generado por prebuild y el bundle JavaScript salieron idénticos.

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

Revisiones hechas al aplicar el cambio, el 2026-12-22, antes del arreglo del GPS y después de `npm ci`. `npx tsc --noEmit` terminó sin errores y sin salida (`e2e/logs/check-20261222-195739-tsc.log`, 0 bytes).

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

## Corrida anterior (sobre 396d769, APK 45d46fd7)
Hecha el 2026-12-21 sobre `main` en `396d769`. Fue reemplazada por el arreglo del GPS, que cambió código de la app (`services/deviceLocation.ts`).

| Área | Resultado |
|---|---|
| Revisiones estáticas y pruebas | lint y tsc sin errores; Jest 29 suites, 249 pruebas; RLS 1 suite, 11 pruebas; typecheck de `e2e/` sin errores (`e2e/logs/check-20261221-222616-<nombre>.log`). |
| `npm audit --omit=dev` | 30 (0 críticas, 11 altas, 19 moderadas, 0 bajas), antes de la corrección de `plist`. |
| APK | 99.281.391 bytes, 4 ABI con 24 `.so` cada una, sha256 `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277` (`apk-20261221-234128.log`). |
| Build | `BUILD SUCCESSFUL in 1h 7m 47s` (`gradle-20261221-223335-1.log`). |
| Arranque en frío | `Boot completed in 83699 ms`; "Not Responding" de `com.android.systemui` cerrado con "Wait" (`boot-20261221-234504-emulator-5554.log`). |
| E2E | 33/33 en 7 specs, `Spec Files: 7 passed, 7 total (100% completed) in 00:08:26`; logcat sin `FATAL EXCEPTION` ni `ANR in`. |
| sha256 instalado | Antes y después: `45d46fd728bcd320f29ceac9808e6e545cfa6d4d26383dc2e5f14e30d2eeb277`. |
| Logs | `run-20261221-234753-emulator-5554-10.log`, `logcat-20261221-234753-emulator-5554-10.log`, `install-20261221-234730-emulator-5554-10.log`. |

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
