# Evidencia fase 4

Fecha: 2026-12-19

## Verificación estática y Jest
- `npm run typecheck`: sin errores.
- `npm run lint`: 0 errores, 1 advertencia en `.expo/types/router.d.ts` (archivo generado).
- `npx jest`: 10 suites, 123 pruebas en verde.

## Development build en emulador (Pixel_8, Android 17, arranque en frío)
Usuario de prueba A de `.env.test`.

| Criterio | Flujo | Resultado | Captura |
|---|---|---|---|
| 4 | Guardar sin título | "Escribe un título." | `docs/img/fase4-titulo-obligatorio.png` |
| 4 | Término el mismo día a las 00:00, anterior al inicio | "El término debe ser posterior al inicio." | `docs/img/fase4-termino-invalido.png` |
| 3 | Crear "Prueba fase 4" (19 dic 23:00, lugar "Casa") | Snackbar "Evento creado"; aparece en el día con punto y anuncio "19 de diciembre, 1 evento" | `docs/img/fase4-evento-creado.png` |
| 3 | Abrir detalle | Título, chip, rango completo y lugar | `docs/img/fase4-detalle.png` |
| 5 | Editar título | "Cambios guardados"; la lista muestra el título nuevo | — |
| 5 | Cerrar el formulario con cambios | Diálogo "¿Descartar los cambios?" | — |
| 6 | Wi-Fi y datos apagados: crear | "Sin conexión. Tu evento no se guardó; inténtalo de nuevo."; el formulario conserva lo escrito | `docs/img/fase4-sin-conexion-crear.png` |
| 6 | Sin conexión: editar | Mismo mensaje; conserva el formulario | — |
| 6 | Sin conexión: eliminar | "Sin conexión. El evento no se eliminó; inténtalo de nuevo." | `docs/img/fase4-sin-conexion-eliminar.png` |
| 5 | Eliminar con conexión | Diálogo de confirmación, "Evento eliminado", el día queda sin punto y con estado vacío | — |
| — | Cambiar de mes sin conexión | Falla de inmediato (NetInfo) con "No se pudieron cargar tus eventos." + "Reintentar"; al volver la red se recarga sola en ~3 s | `docs/img/fase4-error-reintentar.png` |
| — | Evento 00:00 → 00:00 del día siguiente | Riel "Todo el día" y etiqueta accesible "…, todo el día, estado Sin respuesta" | `docs/img/fase4-todo-el-dia.png` |
| — | Evento 19 dic 23:00 → 22 dic 00:00 | Solo aparece en el 19 (punto y lista); los días 20–22 quedan vacíos; el detalle muestra "Sáb 19 dic, 23:00 – Mar 22 dic, 00:00" | — |
| — | Cambiar la hora de inicio | El término conserva la duración (23:00→00:00 pasó a 00:00→01:00) | — |
| — | Tema oscuro: calendario y formulario con error | Colores por rol del tema, texto y chips legibles | `docs/img/fase4-tema-oscuro-calendario.png`, `docs/img/fase4-tema-oscuro-formulario.png` |

## Red irregular
- Las consultas fallan de inmediato si NetInfo declara sin red; con red "conectada" pero que no responde, las peticiones a Supabase se abortan a los 10 s y se reintenta una vez (1 s de espera).
- Al volver `isInternetReachable`, las consultas con error se reintentan solas.



## Incidente de la prueba
El emulador (API 37) pide el permiso "dispositivos cercanos" (`ACCESS_LOCAL_NETWORK`) al abrir el development build. Al denegarlo, la app no llega a Metro y muestra "Unable to load script" (en logcat, `[Worklets] JavaScript context is not available yet`). Se resolvió concediéndolo con `adb shell pm grant com.asisto.app android.permission.ACCESS_LOCAL_NETWORK` y relanzando. Además, el PC se reinició durante la corrida anterior (~18:58).

## Accesibilidad: TalkBack y fuente al 200 %

Método: TalkBack activo en el emulador (API 37); el árbol de accesibilidad se volcó con `uiautomator dump`, que también lista los nodos ocultos con `importantForAccessibility="no-hide-descendants"`. Los gestos de TalkBack inyectados con `adb input` (deslizar para avanzar el foco) no mueven el foco en este emulador, así que **el orden de foco y la voz de TalkBack no se escucharon**: se revisaron las etiquetas, roles y tamaños del árbol. La pasada manual con voz queda anotada en la fase 8 de `docs/5_MVP.md`.

Defectos encontrados y corregidos en esta pasada:

| Hallazgo | Corrección |
|---|---|
| La etiqueta completa de la tarjeta ("Título, 09:00 a 10:30, Lugar, estado …") quedaba en un contenedor no enfocable de `Card`; TalkBack leía solo el título y el chip aparte. Los tests de Jest no lo detectaban. | `EventCard` usa `TouchableRipple` con la etiqueta y oculta a sus hijos: un solo elemento. |
| Flechas del calendario sin etiqueta y encabezado "ajustable" con acciones en inglés (`increment`/`decrement`). | Encabezado propio con botones "Mes anterior" / "Mes siguiente" y el mes como `header`. |
| Chip de estado anunciado como botón. | `StatusChip` expone un único texto "Estado: …". |
| Áreas táctiles de 44 dp (días) y 40 dp (acciones de la barra). | 48 dp en días, flechas y `Appbar.Action` (`touchTarget` en `theme/`). |
| Fuente al 200 %: la hora del riel se partía ("00:0 / 0"). | El riel crece con la fuente (`minWidth` 56, `maxWidth` 112). |

Verificado tras las correcciones:
- Calendario, lista, detalle y formulario con fuente al 200 %: sin textos cortados ni solapados; el último evento no queda tapado por el FAB (`docs/img/fase4-fuente-200-*.png`).
- Tema oscuro con el encabezado nuevo (`docs/img/fase4-tema-oscuro-cabecera.png`).
- Las flechas nuevas cambian de mes.
- Error del formulario: campo "Título, obligatorio" y texto "Escribe un título." en una región `polite`.

## Decisiones y hallazgos

### Android 17 (API 37): permiso de red local
El emulador pide `ACCESS_LOCAL_NETWORK` ("dispositivos cercanos") al abrir el development build. Si se deniega, la app no llega a Metro y muestra "Unable to load script". Se resuelve con `adb shell pm grant com.asisto.app android.permission.ACCESS_LOCAL_NETWORK` y `adb reverse tcp:8081 tcp:8081`. Las pruebas E2E deben concederlo en el setup (`AGENTS.md` §9: `pm revoke` solo para el permiso que se prueba).

### Red irregular
- `networkMode: 'always'`: con el modo por defecto TanStack Query pausa las consultas sin red y el spinner no termina; así fallan de inmediato y se muestra el error con "Reintentar".
- `refetchOnReconnect: true` hay que activarlo a mano: con `networkMode: 'always'` TanStack lo deja en `false` y las consultas con error no se recuperaban al volver la red.
- Guardar usa solo `isConnected`: `isInternetReachable` da falsos negativos en redes que bloquean su ping de comprobación.

### Un test en verde no prueba la accesibilidad
El test de la etiqueta de la tarjeta pasaba mientras TalkBack no la habría leído: `Card` de Paper pone `accessibilityLabel` en un contenedor no enfocable y el elemento pulsable interno solo tenía el texto del título. Por eso la pasada manual con voz de TalkBack queda en la fase 8 (`docs/5_MVP.md`).

### Entorno de pruebas
- Metro en modo CI no recarga: hay que reiniciarlo para ver cambios de código.
- Los gestos de TalkBack inyectados con `adb input` no mueven el foco en el emulador.
- `uiautomator dump` lista también los nodos ocultos con `importantForAccessibility="no-hide-descendants"`, que TalkBack no ve.
