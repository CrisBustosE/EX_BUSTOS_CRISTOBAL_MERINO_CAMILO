# Evidencia fase 8

Fecha: 2026-12-21

## Resumen

| Área | Resultado |
|---|---|
| `npm run typecheck` | Sin errores. |
| `npm run lint` | 0 errores, 1 advertencia en `.expo/types/router.d.ts` (archivo generado). |
| `npm test` | 29 suites, 249 pruebas en verde (la fase agrega `useReduceMotion`). |
| Emulador | Pixel_8 (Android 17), development build, tema claro y oscuro, fuente 1.0 y 2.0. |
| Hecho | Áreas táctiles de 48 dp, reducción de animaciones, foco de TalkBack en el título, fuente al 200 % sin cortes, tema oscuro, permisos denegados, revisión de textos contra `4_DESIGN.md` §8. |
| Voz de TalkBack | Pasada de Cristóbal Bustos y Camilo Meriño, cada uno en sus pantallas (ver "Pasada con voz de TalkBack"). |
| Accessibility Scanner | Ejecutado: 49 sugerencias en la primera pasada; campos de texto y "Añadir ubicación" corregidos (ver "Accessibility Scanner"). |
| Teclado externo | Con teclado externo quedan las limitaciones de calendario y diálogos (ver "Limitaciones conocidas"). |

## Cambios de código

| Cambio | Archivos |
|---|---|
| `AppButton` envuelve el `Button` de Paper con `minHeight: 48`; reemplaza 25 botones de 40 dp y los `contentStyle` sueltos. | `components/AppButton.tsx` y 12 pantallas/componentes |
| Los `SegmentedButtons` de estado medían 38 dp; se les da relleno en la etiqueta (Paper no permite más con `density`). | `components/events/StatusSection.tsx` |
| El `BackAction` de `EventLoadState` y el ícono de mostrar contraseña pasan a 48 dp. | `components/events/EventLoadState.tsx`, `components/auth/AuthForm.tsx` |
| Filas de Importar: el `Checkbox` interno se oculta a TalkBack para no tener dos nodos accionables. | `app/(app)/import.tsx` |
| Reducción de animaciones: tema de Paper con `animation.scale = 0`, `Stack` sin animación y modal de búsqueda sin deslizamiento. | `hooks/useReduceMotion.ts`, `app/_layout.tsx`, `app/(app)/_layout.tsx`, `components/weather/LocationSearchModal.tsx` |
| El foco de TalkBack va al título de la pantalla 400 ms después de montarla. | `components/AppbarTitle.tsx` (inicio, detalle, formulario, Importar, estado de carga) |
| Fuente al 200 %: título de Importar en dos líneas, botones de fecha en columna, ítems del menú más anchos. | `app/(app)/import.tsx`, `components/AppMenu.tsx` |
| Los chips informativos usan `accessibilityRole="text"`. | `components/events/DeviceCalendarSection.tsx`, `app/(app)/import.tsx` |
| El encabezado del modal de búsqueda se dibujaba bajo la barra de estado (`statusBarHeight={0}`). | `components/weather/LocationSearchModal.tsx` |
| Nombres de meses y días fuera de `strings.ts`; dos errores sin indicación de cómo seguir. | `constants/strings.ts`, `components/events/MonthCalendar.tsx` |

## Áreas táctiles (≥ 48 × 48 dp)
Se midieron los límites reales con `uiautomator dump` (densidad 420) sobre cada nodo `clickable`.

| Antes | Después |
|---|---|
| Botones de diálogo y tarjetas: 38,5 y 40 dp. `SegmentedButtons`: 38,1 dp. Ícono de contraseña: 40 dp. | Sin elementos menores a 48 dp en inicio, menú, diálogo de cerrar sesión, detalle, formulario, Importar y login. |

Quedan por debajo de 48 dp solo elementos que no son una acción: los chips de estado ("Sin respuesta", "Ya importado", "Ya está en tu calendario") y el ícono de lupa dentro del campo de búsqueda.

## Fuente al 200 % y tema oscuro
Se capturaron 11 pantallas por combinación (inicio, detalle, diálogo de eliminar, menú, Importar, formulario, búsqueda de ubicación, diálogo de cerrar sesión, login, registro e inicio tras iniciar sesión) en claro con fuente 2.0, oscuro con fuente 1.0 y oscuro con fuente 2.0.

| Pantalla | Resultado | Captura |
|---|---|---|
| Lista, detalle, formulario, Importar, login y diálogo en oscuro | Sin hallazgos de contraste ni de texto. | `docs/img/fase8-oscuro-lista.png`, `docs/img/fase8-oscuro-detalle.png`, `docs/img/fase8-oscuro-formulario.png`, `docs/img/fase8-oscuro-importar.png`, `docs/img/fase8-oscuro-login.png`, `docs/img/fase8-oscuro-dialogo-cerrar-sesion.png` |
| Detalle y estado al 200 % | Las tres opciones pasan a una columna de botones (fase 5). | `docs/img/fase8-fuente200-detalle.png` |
| Lista, formulario y login al 200 % | Sin cortes; el FAB tapa parte de la última tarjeta visible, pero la lista se desplaza. | `docs/img/fase8-fuente200-lista.png`, `docs/img/fase8-fuente200-formulario.png`, `docs/img/fase8-fuente200-login.png` |
| Importar al 200 % | Antes: "Importar del calend…" y "Desde Lun…". Ahora: título en dos líneas y fechas en columna. | `docs/img/fase8-fuente200-importar.png` |
| Menú al 200 % | Antes "Importar del calendari…". Ahora se ve completo. | `docs/img/fase8-fuente200-menu.png` |
| Detalle e Importar en oscuro con 200 % | Sin cortes. | `docs/img/fase8-oscuro-fuente200-detalle.png`, `docs/img/fase8-oscuro-fuente200-importar.png` |

## Permisos denegados (`4_DESIGN.md` §7.7)
Pruebas con los diálogos reales del sistema, partiendo de datos de la app borrados (`pm clear`).

| Flujo | Resultado | Captura |
|---|---|---|
| Ubicación, primer intento | `Dialog` "Acceso a tu ubicación" antes del diálogo del sistema. | `docs/img/fase8-permiso-ubicacion-previo.png`, `docs/img/fase8-permiso-ubicacion-sistema.png` |
| Ubicación, "Don't allow" | `Snackbar` "Sin acceso a tu ubicación. Puedes activarlo en Ajustes." con la acción "Ajustes". | `docs/img/fase8-permiso-ubicacion-denegado.png` |
| Ubicación, segundo intento | Vuelve a salir el `Dialog` previo. | — |
| Ubicación, tras la segunda negativa | El permiso queda bloqueado; cada toque muestra el `Snackbar` sin diálogos, de forma repetible. | — |
| Acción "Ajustes" | Abre `com.android.settings`. | — |
| Calendario (Importar), negativa | `Dialog` "Acceso a tu calendario", diálogo del sistema y mensaje "Sin acceso a tu calendario. Puedes activarlo en Ajustes." con botón "Ajustes". | `docs/img/fase8-permiso-calendario-previo.png`, `docs/img/fase8-permiso-calendario-denegado.png` |

La exportación desde el detalle ya se había verificado en la fase 7 (`docs/evidencia/fase7.md`).

## Reducción de animaciones
`useReduceMotion` lee `AccessibilityInfo.isReduceMotionEnabled` y escucha `reduceMotionChanged`. Con el ajuste activo, Paper anima con escala 0, el `Stack` usa `animation: 'none'` y el modal de búsqueda `animationType="none"`.

- Pruebas Jest (`__tests__/hooks/useReduceMotion.test.ts`): valor inicial, cambio en vivo y limpieza al desmontar.
- En el emulador, con `transition_animation_scale=0` (el valor que lee React Native), el modal y los diálogos abren sin errores en `logcat`. No se midió la duración de las animaciones: el sistema también apaga las suyas con ese ajuste.

## Foco de TalkBack
Con TalkBack activo, el recuadro verde de foco mostró que al abrir el detalle o el formulario el foco caía en el botón "Volver" o "Cerrar", no en el título. Con `AppbarTitle` cae en el título.

| Pantalla | Resultado | Captura |
|---|---|---|
| Inicio | Foco en "Asisto". | `docs/img/fase8-talkback-foco-inicio.png` |
| Detalle | Foco en "Evento". | `docs/img/fase8-talkback-foco-detalle.png` |
| Formulario | Foco en "Nuevo evento". | `docs/img/fase8-talkback-foco-formulario.png` |

## Pasada con voz de TalkBack
Cristóbal Bustos escuchó en el emulador el calendario, la tarjeta de evento, el formulario, el detalle, Importar, el menú y el inicio de sesión, y confirmó que todo se lee. "Eliminar" y "Cerrar sesión" se pueden enfocar en sus diálogos. "Nuevo evento" y "Menú → Importar del calendario" se activan moviendo el foco con gestos y con doble toque; con el ratón del emulador no se logró al primer intento.

Camilo Meriño escuchó el 2026-12-22 las pantallas de ubicación y clima, en el emulador `Medium_Phone_API_37.0` (Android 17), con el APK release anterior (`45d46fd7…`, ver `fase9.md`). El sistema estaba en inglés, así que la voz pronuncia los textos en español con acento inglés; el contenido es el esperado.

| Elemento | Resultado |
|---|---|
| "Usar mi ubicación actual" y "Buscar comuna o ciudad" | Se leen con su nombre. |
| Campo de búsqueda | Lee "Comuna o ciudad". |
| Búsqueda de "Coquimbo" | Anuncia el resultado sin tocar la pantalla. |
| Resultados | Cada uno lee el nombre del lugar. |
| Ubicación elegida | Lee "Ubicación para el clima" con el nombre; la ✕ dice "Quitar ubicación". |
| Clima en el detalle | Se anuncia al cargar y se lee en una sola frase: condición, temperatura y probabilidad de lluvia. |

## Revisión de textos (`4_DESIGN.md` §8)
Se compararon las 167 cadenas de `constants/strings.ts` con el documento.

- Todas las frases entre comillas de §7 y §8 están en el código; las ausentes son plantillas ("N eventos", "HH:MM"), ejemplos de formato, textos de la fase 10 y el contraejemplo "Enviar".
- Ninguna cadena tiene disculpas, voseo, "usted" ni "Enviar".
- Los 65 textos que el documento no define (etiquetas de accesibilidad, errores, mensajes de la fase 7) se revisaron contra las reglas de §8. Se corrigieron `notFound` ("…Vuelve al calendario.") y `unlinkFailed` ("…Quítalo desde tu app de calendario."), que no decían cómo seguir. Los demás errores ya tienen un botón "Reintentar" o "Ajustes".
- Los nombres de meses y días estaban escritos en `MonthCalendar.tsx`; ahora viven en `strings.calendarLocale`.

## Teclado externo
Se usaron las teclas Tab y Enter del emulador (teclado físico `qwerty2`) y se leyó el nodo con `focused="true"` en `uiautomator`.

| Pantalla | Resultado |
|---|---|
| Login | Orden correcto: email, contraseña, mostrar contraseña, entrar, crear cuenta; vuelve al email. Con Enter en el botón se inicia sesión. |
| Formulario | Orden correcto y cíclico: cerrar, título, descripción, fechas y horas, lugar, ubicación actual, buscar, guardar. |
| Inicio | Todo es alcanzable, pero el orden de Tab no es el visual (ver abajo). |
| Detalle | Orden correcto: volver, título, editar, eliminar, chip, asistencia, estado, ubicación, calendario. |
| Importar | Antes: las filas iban antes de los botones de fecha. Ahora: volver, título, desde, hasta, filas. Enter marca y desmarca una fila. |
| Diálogos | Sus botones se alcanzan con Tab, pero el foco no entra al abrirlos (ver abajo). Atrás los cierra. |

## Limitaciones conocidas
- **Orden de Tab en el calendario.** En el inicio, Android recorre las celdas del calendario por columnas (1, 8, 15, 22, 29, luego 2, 9…), y el botón de nuevo evento queda a mitad del recorrido. §9 pide el orden visual, así que esa casilla no se marca. No afecta a TalkBack. Arreglarlo exigiría encadenar `nextFocusForward` entre unos 35 elementos mediante refs, que es frágil con Fabric y con el rerender al cambiar de mes. Las flechas del teclado se mueven espacialmente.
- **Chips de estado.** Cada chip de estado de las tarjetas es una parada de Tab sin acción. `focusable={false}` y `tabIndex={-1}` no la quitaron del chip.
- **Foco en diálogos.** Al abrir un `Dialog`, el foco de teclado se queda en la pantalla de atrás y Tab la recorre antes de llegar a los botones (comprobado en eliminar, descartar y permiso de calendario; en cerrar sesión no se llegó a los botones en 12 pulsaciones). El `Portal` de Paper no es una ventana nativa. §9 pide mover el foco al diálogo, así que esa casilla no se marca.
- **FAB.** Al 200 % tapa parte de la última tarjeta visible; la lista se desplaza.
- **Diálogo "Nearby devices" y servidor de desarrollo.** Salen al reiniciar los datos del development build; no pertenecen a la app de producción.

## Defectos y hallazgos

| Hallazgo | Acción |
|---|---|
| 25 botones medían 38–40 dp. | `AppButton` (48 dp). |
| El foco de TalkBack caía en "Volver" en lugar del título. | `AppbarTitle`. |
| Títulos y fechas cortados al 200 % en Importar y en el menú. | Título de dos líneas, fechas en columna, menú más ancho. |
| El encabezado del modal de búsqueda quedaba bajo la barra de estado. | Se quitó `statusBarHeight={0}`. |
| El ícono de mostrar contraseña medía 40 dp. | 48 dp. |
| Con el teclado abierto, el formulario no se desplazaba y "Guardar evento" quedaba tapado. | `KeyboardAvoidingView` con `behavior="padding"` en el formulario y en login/registro. Verificado con fuente 1.0 y 2.0 (`docs/img/fase8-teclado-formulario.png`). |
| Atrás con el menú "⋮" abierto salía de la app. | `AppMenu` consume el evento y cierra el menú. |
| En Importar, Tab llegaba a las fechas después de las filas. | `collapsable={false}` en la fila de fechas. |
| Con el menú "⋮" abierto, TalkBack recorría el calendario de atrás antes de llegar a las opciones. | El calendario se oculta al lector mientras el menú está abierto (`importantForAccessibility`); el primer gesto llega a "Importar del calendario". |
| Activar algo detrás del menú abierto dejaba el menú flotando en la pantalla siguiente. | `AppMenu` cierra el menú cuando la pantalla pierde el foco. |
| La captura del menú al 200 % mostraba Importar. | Se repitió (`docs/img/fase8-fuente200-menu.png`); el menú se ve completo. |
| Los chips informativos se anunciaban como botones. | `accessibilityRole="text"`. |
| El título "Asisto" quedaba pegado al borde desde que existe `AppbarTitle`: Paper no reconocía el envoltorio y omitía su margen. | `AppbarTitle` se identifica como `Appbar.Content` y aplica el estilo que recibe. Se repitieron las dos capturas afectadas (`fase8-fuente200-menu.png` y `fase8-talkback-foco-inicio.png`). |
| Una prueba inicial pareció mostrar que el `Snackbar` de ubicación bloqueada no salía. | Error de la prueba (capturas y `adb` en paralelo); en una corrida limpia sale siempre. |

## Accessibility Scanner

Escaneado el 2026-12-21 en el development build. `docs/img/scanner-*.png` es la primera pasada; `scanner-*-corregido.png`, la repetición tras los arreglos.

| Pantalla | Claro | Tras los arreglos | Oscuro (antes de los arreglos) |
|---|---|---|---|
| Login | 5 | 2 | sin escanear |
| Crear cuenta | 6 | 2 | sin escanear |
| Calendario | 2 | | 2 |
| Menú | 3 | | sin escanear |
| Detalle | 2 | 1 | 2 |
| Diálogo eliminar | 3 | | sin escanear |
| Formulario | 7 | 4 | 7 |
| Importar | 10 | | sin escanear |

| Sugerencia | Dónde | Evaluación |
|---|---|---|
| Editable item label e Item descriptions | Campos de texto | **Corregido** con `AppTextInput`: el nombre va en `hint` y `contentDescription` queda vacío. |
| Unexposed Text | "Añadir ubicación" | **Corregido:** la etiqueta pasa a "Añadir ubicación para ver el clima". |
| Text contrast | Campos de texto vacíos (nuevo tras el arreglo) | Falso positivo: el `hint` es transparente y el Scanner mide #757780, el color `outline` del borde (4,24:1). |
| Text contrast | Ícono de mostrar contraseña | Probable falso positivo por lo visto en la captura; sin medir. |
| Touch target (32 dp) | Chips de estado | El chip no tiene acción propia; tocarlo en una tarjeta abre el detalle. |
| Touch target (36 dp) | Checkbox de Importar | La fila completa alterna la selección. |
| Unexposed Text | Fechas del formulario e Importar, fila de todo el día | La etiqueta usa la fecha larga u otro formato que el texto visible. |
| Unexposed Text | "Asisto" con el menú abierto | Intencional: el fondo se oculta al lector. |
| Text contrast | Botón "Importar 0 eventos" | Botón deshabilitado, exento en WCAG. |
| Text contrast | "Cancelado" bajo el diálogo eliminar | Está detrás del velo del diálogo. |

Pasada manual con TalkBack sobre los campos de texto: "Título" vacío se anuncia como "Título, obligatorio", con texto se lee lo escrito, y los demás campos se comportan igual.

## Sin verificar
- El teclado abierto en la búsqueda de ubicación.
- Que el `Checkbox` de Importar quede oculto a TalkBack: `uiautomator` lo sigue listando; se comprobó que tocar el checkbox o la fila alterna la selección una sola vez.
