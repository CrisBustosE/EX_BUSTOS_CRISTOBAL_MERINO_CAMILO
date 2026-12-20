# Evidencia fase 5

Fecha: 2026-12-20

## Resumen

| Área | Resultado |
|---|---|
| `npm run typecheck` | Sin errores. |
| `npm run lint` | 0 errores, 1 advertencia en `.expo/types/router.d.ts` (archivo generado). |
| `npm test` | 17 suites, 167 pruebas en verde (10 nuevas respecto a `main`: 4 del selector, 4 de `useNow`, 2 de la actualización optimista). |
| Emulador | Pixel_8 (Android 17, arranque en frío con `-no-snapshot-load`), usuario de prueba A. Criterio 8 cumplido, incluido el cambio de opciones al pasar la hora de inicio. |
| Hallazgo corregido | Con la fuente al 200 % los tres segmentos cortaban el texto ("No asi…", "Cancel…"); ahora las opciones pasan a una columna de botones. |
| Sin verificar | Voz de TalkBack, Accessibility Scanner y reducción de animaciones (fase 8 de `docs/5_MVP.md`); los estados de carga y error del detalle no cambiaron en esta fase y no se repitieron. |

## Pruebas Jest nuevas
- `__tests__/events/StatusSection.test.tsx`: antes del inicio ofrece Sin respuesta, Asistiré y Cancelado sin tarjeta; al pasar `startsAt` cambia a Asistí, No asistí y Cancelado y aparece "¿Asististe?"; la tarjeta responde `attended` y `missed`; no pregunta si ya está en `attended` o `cancelled`.
- `__tests__/hooks/useNow.test.ts`: se refresca exactamente en `target` (1 ms antes no, en `target` sí); acota el retardo a 2³¹ − 1 ms; un `target` pasado no cambia la hora; cancela el temporizador al desmontar.
- `__tests__/hooks/useSetEventStatus.test.tsx`: el detalle y la lista del mes muestran el estado nuevo antes de que responda el servidor; si la petición falla se restauran ambos y los demás eventos no se tocan.
- Comprobación de que las pruebas detectan fallos: se quitó temporalmente la reversión (`onError`) y el acotado del retardo (`Math.min`); fallaron 2 pruebas. Los archivos se restauraron.

## Development build en emulador
Datos sembrados con el usuario A mediante la API de Supabase (RLS aplica) y borrados al final: "F5 Futuro" (empieza en 4 min, `going`), "F5 Iniciado" (empezó hace 1 h, `going`) y "F5 Cancelado" (`cancelled`). Zona horaria del emulador: GMT.

| Criterio | Flujo | Resultado | Captura |
|---|---|---|---|
| 8 | Lista del día con un evento `cancelled` | Título tachado, chip "Cancelado" con ícono y texto | `docs/img/fase5-lista.png` |
| 8 | Detalle antes del inicio | Chip "Asistiré" y selector con Sin respuesta, Asistiré y Cancelado; sin tarjeta "¿Asististe?" | `docs/img/fase5-antes-inicio.png` |
| 8 | Cambiar a "Sin respuesta" antes del inicio | Chip y selector cambian al instante; el valor queda guardado en la base | — |
| 8 | Quedarse en el detalle hasta las 20:07:50 (hora de inicio) | Sin recargar, el selector pasa a Asistí, No asistí y Cancelado y aparece "¿Asististe?" con "Asistí" y "No asistí"; el chip conserva "Sin respuesta" | `docs/img/fase5-tras-inicio.png` |
| 8 | Evento iniciado en `going` ("F5 Iniciado"), tema oscuro | Chip "Asistiré" conservado, nada marcado en el selector, tarjeta "¿Asististe?" | `docs/img/fase5-detalle-oscuro.png` |
| 8 | Tocar "No asistí" en la tarjeta | La tarjeta desaparece, chip ámbar "No asistí" y segmento marcado | `docs/img/fase5-respondio-no-asisti.png` |
| 6 / 3.5 | Wi-Fi y datos apagados, tocar "Asistí" | El estado vuelve a "No asistí" y aparece "Sin conexión. El estado no se cambió; inténtalo de nuevo." | `docs/img/fase5-sin-conexion.png` |
| — | Volver a la lista | Estados al día: el evento respondido y el cancelado reflejan el cambio | `docs/img/fase5-lista-oscuro.png` |
| — | Fuente del sistema al 200 %, lista y detalle | Sin textos cortados ni superpuestos; selector en columna con ícono y texto | `docs/img/fase5-fuente-200.png` |
| 8 | Fuente al 200 %: tocar "Cancelado" | La lista muestra el título tachado y el chip "Cancelado" (también en la base de datos) | `docs/img/fase5-fuente-200-cancelado.png` |
| — | Teclado externo (`adb input keyevent`) | Tab recorre Volver → título de la barra → Editar → Eliminar → chip → Asistí → No asistí → Cancelado; flechas + Enter sobre "Asistí" guardan `attended` | — |
| — | Árbol de accesibilidad (`uiautomator dump`) | Botones con etiqueta en español: "Asistí", "No asistí", "Cancelado", "Estado: …"; áreas táctiles ≥ 120 px (≥ 48 dp) | — |

## Defectos y hallazgos

| Hallazgo | Acción |
|---|---|
| Con la fuente al 200 % los tres segmentos de `SegmentedButtons` cortaban el texto ("No asi…", "Cancel…"); quitar los íconos no bastó porque Paper fija 16 dp de relleno por segmento. | Con `fontScale > 1.3`, `StatusSection` muestra las mismas opciones como columna de botones con ícono y texto. Verificado en el emulador. |
| El botón "No asistí" (`contained-tonal`) sobre la tarjeta `secondaryContainer` se ve como texto sin fondo, porque ambos colores casi coinciden. Es lo que pide `4_DESIGN.md` §7.3. | Sin cambio; se propone en la revisión de la fase 8 darle borde o cambiar el fondo de la tarjeta. |
| Al cambiar de estado sin conexión, el aviso "Open debugger to view warnings" de LogBox (solo development build) tapó el `Snackbar` en el primer intento. | Cerrado el aviso, el `Snackbar` salió como se esperaba. No ocurre en el APK release. |
| El cambio optimista y su reversión se ven como un parpadeo breve sin conexión, porque `ensureOnline` falla antes de la petición. | Esperado; el aviso explica que el estado no se cambió. |

## Pendiente (fuera de esta fase)
- Pasada manual con voz de TalkBack y Accessibility Scanner de Google (fase 8).
- Prueba Appium del flujo de estado (fase 11).
