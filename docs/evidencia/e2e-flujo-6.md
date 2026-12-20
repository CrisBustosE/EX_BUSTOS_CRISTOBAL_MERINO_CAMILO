# Evidencia E2E · flujo 6 (permiso de ubicación denegado)

Fecha: 2026-12-20

## Entorno
- Emulador: `Medium_Phone_API_37.0` (`emulator-5554`), Android 17 / API 37, x86_64, Google Play, `-gpu host`, con las tres escalas de animación en 0.
- Versiones: Appium 3.9.1, UiAutomator2 driver 8.7.3 (`APPIUM_HOME` local en `e2e/.appium`), WebdriverIO 9.32.0.
- APK: `android/app/build/outputs/apk/release/app-release.apk` con los cambios de accesibilidad de este PR, generado con `gradlew assembleRelease -PreactNativeArchitectures=x86_64` (`BUILD SUCCESSFUL in 2m 10s`). Ambas corridas usan este mismo APK; antes de cada una se desinstaló la app y se instaló de nuevo.
- El permiso se deniega pulsando "No permitir" en el diálogo real del sistema, sin `pm revoke`.

## Corrida 1 · las 6 specs (19:24)
Log: `e2e/logs/run-20261220-192433-emulator-5554-5.log`; logcat: `e2e/logs/logcat-20261220-192433-emulator-5554-5.log`.

| Momento | sha256 |
|---|---|
| Antes | `d1b258781c52f5ee150294fb7ae353dde5f7660daf2e69aa83f69cca4d612ae3` |
| Después | `d1b258781c52f5ee150294fb7ae353dde5f7660daf2e69aa83f69cca4d612ae3` |

Resultado: `Spec Files: 5 passed, 1 failed, 6 total`, 21/26. Pasaron smoke (1), flujo 1 (5), flujo 2 (6), flujo 3 (5) y flujo 5 (3): los 20 tests anteriores. En el flujo 6 pasaron 2 y fallaron 4.

Causa: el diálogo del sistema sí apareció (captura y page source de `afterTest` con `permission_deny_button`, `displayed="true"`), pero el selector no lo encontró. `systemDeny()` usaba el patrón `com\\.android\\...` y `quote()` duplica las `\`; UiAutomator2 no deshace ese escape:

```
Matched 0 elements using selector UiSelector[RESOURCE_ID_REGEX=com\\.android\\.permissioncontroller:id/permission_deny(_and_dont_ask_again)?_button]
```

Las otras 3 pruebas fallaron en cadena porque el diálogo quedó tapando el formulario. Arreglo: el patrón va sin `\` (el punto sin escapar también calza con el punto real) y el JSDoc de `byResourceIdMatching` lo advierte. No se cambió la app.

## Corrida 2 · solo `specs/permissions.e2e.ts` (19:36)
Log: `e2e/logs/run-20261220-193631-emulator-5554-6.log`; logcat: `e2e/logs/logcat-20261220-193631-emulator-5554-6.log`; diálogos (`dumpsys activity top` mientras el diálogo del sistema estaba en primer plano): `e2e/logs/dialogs-20261220-193631-emulator-5554-6.log`.

| Momento | sha256 |
|---|---|
| Antes | `d1b258781c52f5ee150294fb7ae353dde5f7660daf2e69aa83f69cca4d612ae3` |
| Después | `d1b258781c52f5ee150294fb7ae353dde5f7660daf2e69aa83f69cca4d612ae3` |

Salida completa:

```
> asisto-e2e@1.0.0 test
> wdio run wdio.conf.ts --spec specs/permissions.e2e.ts


Execution of 1 workers started at 2026-12-20T22:36:38.558Z

[0-0] RUNNING in Android on Android - file:///C:/dev/asisto/e2e/specs/permissions.e2e.ts
[0-0] PASSED in Android on Android - file:///C:/dev/asisto/e2e/specs/permissions.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[app-release.apk Android #0-0] Running: app-release.apk on Android
[app-release.apk Android #0-0] Session ID: 0c79382d-053d-42a7-a2a3-45ca3318b15c
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] » specs\permissions.e2e.ts
[app-release.apk Android #0-0] Flujo 6 · Permiso de ubicación denegado
[app-release.apk Android #0-0]    ✓ no pide el permiso al abrir la app ni el formulario
[app-release.apk Android #0-0]    ✓ "Ahora no" cierra la explicación sin abrir el diálogo del sistema
[app-release.apk Android #0-0]    ✓ al negarlo en el diálogo del sistema avisa con la acción "Ajustes"
[app-release.apk Android #0-0]    ✓ tras el segundo rechazo queda bloqueado: avisa al instante, sin diálogos
[app-release.apk Android #0-0]    ✓ "Ajustes" abre los ajustes del sistema y al volver sigue el formulario
[app-release.apk Android #0-0]    ✓ sin permiso, la búsqueda asigna la ubicación y el evento se guarda
[app-release.apk Android #0-0]
[app-release.apk Android #0-0] 6 passing (1m 12.8s)


Spec Files:	 1 passed, 1 total (100% completed) in 00:01:21
```

Total con este APK: 26/26 (20 de la corrida 1 y 6 de la corrida 2).

## Botones "No permitir" del sistema
El diálogo del sistema apareció dos veces; en el tercer toque no apareció ningún diálogo (ni el de la app ni el del sistema).

| Rechazo | Botón visible | Fuente |
|---|---|---|
| Primero (19:37:09) | `com.android.permissioncontroller:id/permission_deny_button` | `dumpsys activity top` (visible `V`, el otro `G`) y logcat `QueryController` (`viewIdResName`, texto "Don’t allow") |
| Segundo (19:37:19) | `com.android.permissioncontroller:id/permission_deny_and_dont_ask_again_button` | ídem |

Cada corrida crea una cuenta nueva por spec que se registra; se eliminan a mano desde el panel de Supabase (Authentication > Users).
