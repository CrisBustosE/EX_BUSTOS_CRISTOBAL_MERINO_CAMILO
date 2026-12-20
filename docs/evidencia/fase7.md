# Evidencia fase 7

Fecha: 2026-12-20

## Resumen

| Área | Resultado |
|---|---|
| `npm run typecheck` | Sin errores. |
| `npm run lint` | 0 errores, 1 advertencia en `.expo/types/router.d.ts` (archivo generado). |
| `npm test` | 28 suites, 245 pruebas en verde. |
| Emulador | Pixel_8 (Android 17), development build. Criterios 9 y 10 cumplidos con un calendario `LOCAL` ("Asisto Test") y con la cuenta de Google de prueba `test.correo.078@gmail.com`. |
| Validación con Google | Exportar, importar, propagar el borrado y conservar el evento de origen al quitar el vínculo; ver la sección siguiente. |
| Sin verificar | El spec `e2e/specs/calendar.e2e.ts` (flujo 4) no se ha corrido con Appium: falta `e2e/.env` y un APK release. Solo se probó el setup (`seedCalendar`, `deviceEventTitles`) y el typecheck de `e2e/`. Voz de TalkBack y Accessibility Scanner quedan para la fase 8. |

## Pruebas Jest
Con `expo-calendar` simulado se cubren las reglas de vínculos de `docs/2_DOMAIN.md` §6.2: duplicados, repeticiones con `deviceEventId` compuesto, día completo a 00:00–00:00, evento borrado fuera de la app y ausencia de calendarios con escritura. Son la prueba de esas reglas; el emulador solo confirma la integración.

## Validación manual con la cuenta de Google
Cuenta agregada al emulador por el usuario. Tras abrir Google Calendar una vez apareció el calendario de la cuenta (`calendar_access_level=700`, `calendars._id=2`) junto a "Asisto Test".

| Criterio | Flujo | Resultado | Captura |
|---|---|---|---|
| 9 | Exportar "F7 Tercero" con dos calendarios con escritura | El selector "Elige un calendario" lista "Asisto Test" y `test.correo.078@gmail.com` | `docs/img/fase7-selector-google.png` |
| 9 | Elegir el calendario de Google | Chip "Ya está en tu calendario"; el evento queda en `calendar_id=2` | `docs/img/fase7-exportado-google.png` |
| 9 | Sincronización | El evento pasó de `dirty=1`, `_sync_id=NULL` a tener `_sync_id` asignado por Google en menos de 45 s | — |
| 10 | Importar, rango por defecto | Lista agrupada por día con eventos de ambos calendarios; el evento exportado sale deshabilitado con "Ya está en tu calendario" | `docs/img/fase7-importar-google.png` |
| 10 | Importar "Evento_de_Google" | Aviso "1 evento importado"; la fila queda deshabilitada con "Ya importado" | `docs/img/fase7-importado-google.png` |
| 9 | Eliminar en Asisto el evento exportado | Desaparece de la lista; en el proveedor la fila de Google queda con `deleted=1` (pendiente de sincronizar el borrado) | `docs/img/fase7-eliminado-google.png` |
| 10 | Eliminar en Asisto el evento importado | Desaparece de Asisto; el evento de Google sigue con `deleted=0` | — |

El evento "Evento_de_Google" se creó en el calendario de la cuenta con `adb shell content insert` (no desde la app de Google Calendar, cuya interfaz no mostró eventos en la vista de mes). Es una fila real de la cuenta y el proveedor la marca para sincronizar.

## Flujos verificados en el emulador con el calendario local
Calendario `LOCAL` "Asisto Test" (`calendar_access_level=700`) y eventos de prueba sembrados con `adb`.

| Criterio | Flujo | Resultado | Captura |
|---|---|---|---|
| 9 | Exportar en tema claro y oscuro | Diálogo propio "Acceso a tu calendario", luego el diálogo real del sistema; con un solo calendario no pregunta; chip "Ya está en tu calendario" | `docs/img/fase7-exportado-claro.png`, `docs/img/fase7-exportado-oscuro.png` |
| 9 | Permiso denegado | "Sin acceso a tu calendario. Puedes activarlo en Ajustes." con acción "Ajustes" | — |
| 9 | Sin calendarios con escritura | "No hay calendarios disponibles para guardar. Añade una cuenta en Ajustes > Cuentas." con "Cancelar" y "Ajustes" | `docs/img/fase7-sin-calendarios.png` |
| 9 | Cancelar un evento exportado | El título del evento del dispositivo pasa a "Cancelado: …" | `docs/img/fase7-cancelado-propagado.png` |
| 9 | Editar el título | "Cambios guardados"; el evento del dispositivo conserva el vínculo | — |
| 9 | Evento borrado fuera de la app | "El evento ya no estaba en tu calendario; se quitó el vínculo." y vuelve el botón "Añadir a mi calendario" | `docs/img/fase7-evento-faltante.png` |
| 10 | Importar con repeticiones y día completo | Eventos simple, de día completo (00:00–00:00) y recurrente (una fila por ocurrencia); "3 eventos importados" y filas "Ya importado" | `docs/img/fase7-importar-lista.png`, `docs/img/fase7-importar-seleccion.png`, `docs/img/fase7-importado-dia-completo.png` |
| 10 | Detalle de un evento importado | "Mar 22 dic · Todo el día" y chip "Ya importado" | `docs/img/fase7-detalle-importado.png` |

## Defectos y hallazgos

| Hallazgo | Acción |
|---|---|
| El ícono del selector de calendarios usaba el color del proveedor (azul puro) y no contrastaba en tema oscuro. | Se quitó; el ícono usa el color del tema. |
| El selector de calendarios muestra el nombre de la cuenta de Google como nombre del calendario (`test.correo.078@gmail.com`), que se corta en filas estrechas. | Es el nombre que entrega Android; sin cambio. |
| "Evento_de_Google" se ve como 13:00–14:00 y se sembró para las 10:00–11:00: la inserción con `adb` calculó los instantes con la zona horaria del equipo de desarrollo. | [INFERENCIA] Error de la siembra de prueba, no de la app; no se verificó contra la zona del emulador. |
| Las filas de importación con nombre de calendario largo ocupan tres líneas. | Sin cambio; se revisa con la fuente grande en la fase 8. |

## Pendiente (fuera de esta fase)
- Corrida Appium del flujo 4 con el APK release (fase 11).
- Revisión de accesibilidad de las pantallas Importar y del selector de calendarios (fase 8).
