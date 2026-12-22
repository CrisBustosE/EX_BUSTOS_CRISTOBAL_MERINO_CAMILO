# Diseño de interfaz

Diseño visual y de interacción de la app descrita en `1_BRIEF.md`, con el modelo de `2_DOMAIN.md` y los componentes de React Native Paper definidos en `3_STACK.md`.

## 1. Dirección visual

**Calma y claridad con azul cobalto.** La app es una agenda personal: se abre muchas veces al día durante pocos segundos. El diseño prioriza leer de un vistazo **qué hay hoy, a qué hora y en qué estado está**.

- **Cobalto** (`#0047AB`) como único color de marca: acciones principales, día seleccionado, foco.
- **Ámbar** como acento cálido secundario, reservado a un solo significado ("No asistí"), para que el cobalto no quede solo y frío.
- Superficies casi blancas con un leve matiz azul (claro) o gris azulado profundo (oscuro); nada de negro puro ni blanco puro de fondo.
- Sin decoración: sin degradados, ilustraciones ni sombras marcadas. La jerarquía la dan la tipografía, el espaciado y los contenedores tonales de MD3.

**Elemento distintivo: el riel horario.** En la lista del día, cada evento muestra su hora de inicio en una columna fija a la izquierda, en cifras tabulares, unida por una línea vertical cobalto fina. La lista se lee como una línea de tiempo del día sin necesidad de una vista semanal o por horas.

## 2. Color

Esquema generado con las tonalidades de Material Color Utilities a partir del cobalto (HCT: tono 269°, croma 57,5). Los valores son los roles del tema MD3 de React Native Paper (`theme/`). Contrastes calculados con la fórmula de WCAG 2.1.

### 2.1 Roles del tema

| Rol | Claro | Oscuro |
|-----|-------|--------|
| `primary` | `#0047AB` | `#B1C5FF` |
| `onPrimary` | `#FFFFFF` | `#002C70` |
| `primaryContainer` | `#DAE2FF` | `#00419E` |
| `onPrimaryContainer` | `#001946` | `#DAE2FF` |
| `secondary` | `#585E71` | `#C0C6DC` |
| `onSecondary` | `#FFFFFF` | `#2A3042` |
| `secondaryContainer` | `#DCE2F9` | `#404659` |
| `onSecondaryContainer` | `#151B2C` | `#DCE2F9` |
| `tertiary` | `#865304` | `#FDB967` |
| `onTertiary` | `#FFFFFF` | `#472A00` |
| `tertiaryContainer` | `#FFDDB9` | `#663E00` |
| `onTertiaryContainer` | `#2B1700` | `#FFDDB9` |
| `error` | `#BA1A1A` | `#FFB4AB` |
| `onError` | `#FFFFFF` | `#690005` |
| `errorContainer` | `#FFDAD6` | `#93000A` |
| `onErrorContainer` | `#410002` | `#FFDAD6` |
| `background` / `surface` | `#FAF8FF` | `#11131A` |
| `onBackground` / `onSurface` | `#191B23` | `#E4E2E6` |
| `surfaceVariant` | `#E1E2EC` | `#44464F` |
| `onSurfaceVariant` | `#44464F` | `#C5C6D0` |
| `outline` | `#757780` | `#8F9099` |
| `outlineVariant` | `#C5C6D0` | `#44464F` |
| `inverseSurface` | `#303034` | `#E4E2E6` |
| `inverseOnSurface` | `#F2F0F4` | `#303034` |
| `inversePrimary` | `#B1C5FF` | `#0047AB` |
| `elevation.level0…5` | `transparent`, `#EEEFFB`, `#E6EAF8`, `#DFE5F6`, `#DCE3F5`, `#D7DFF3` | `transparent`, `#191C25`, `#1E212C`, `#232733`, `#242835`, `#272C3A` |

**Roles propios** (extienden el tema; armonizados con el cobalto):

| Rol | Claro | Oscuro |
|-----|-------|--------|
| `success` | `#1B6B45` | `#8AD7A8` |
| `onSuccess` | `#FFFFFF` | `#003920` |
| `successContainer` | `#A5F3C3` | `#005231` |
| `onSuccessContainer` | `#002111` | `#A5F3C3` |

### 2.2 Contrastes verificados

Mínimos WCAG 2.1 AA: **4,5:1** texto normal, **3:1** texto grande (≥ 18 sp, o ≥ 14 sp en negrita) y componentes de interfaz.

| Par (texto / fondo) | Claro | Oscuro |
|---------------------|-------|--------|
| `onPrimary` / `primary` | 8,44 | 7,72 |
| `onPrimaryContainer` / `primaryContainer` | 13,28 | 7,25 |
| `onSecondaryContainer` / `secondaryContainer` | 13,30 | 7,28 |
| `onTertiaryContainer` / `tertiaryContainer` | 13,30 | 7,23 |
| `onSuccessContainer` / `successContainer` | 13,22 | 7,20 |
| `onErrorContainer` / `errorContainer` | 13,26 | 7,24 |
| `onError` / `error` | 6,46 | 7,72 |
| `onSurface` / `surface` | 16,31 | 14,42 |
| `onSurfaceVariant` / `surface` | 8,92 | 10,92 |
| `onSurfaceVariant` / `surfaceVariant` | 7,29 | 5,53 |
| `primary` / `surface` (enlaces, botones de texto) | 8,01 | 10,87 |
| `error` / `surface` (texto de error) | 6,13 | 10,93 |
| `onSurface` / `elevation.level5` | 12,88 | 10,82 |
| `outline` / `surface` (bordes de campos) | 4,24 | 5,85 |

Reglas de uso:

- `outline` solo para bordes y divisores, **nunca para texto**.
- Texto secundario siempre en `onSurfaceVariant`, no en grises con opacidad.
- Ningún texto sobre `primary` sin usar `onPrimary`.

### 2.3 Colores de estado del evento

El estado nunca depende solo del color: siempre lleva **ícono + texto**.

| `EventStatus` | Etiqueta | Ícono (MaterialCommunityIcons) | Chip (fondo / texto e ícono) | Extra |
|---------------|----------|--------------------------------|------------------------------|-------|
| `pending` | Sin respuesta | `help-circle-outline` | `surface` con borde `outline` / `onSurfaceVariant` | — |
| `going` | Asistiré | `calendar-clock` | `primaryContainer` / `onPrimaryContainer` | — |
| `attended` | Asistí | `check-circle` | `successContainer` / `onSuccessContainer` | — |
| `missed` | No asistí | `close-circle-outline` | `tertiaryContainer` / `onTertiaryContainer` | — |
| `cancelled` | Cancelado | `cancel` | `surfaceVariant` / `onSurfaceVariant` | Título tachado en la lista |

`error` se reserva para errores de la app; "No asistí" no es un error y por eso usa el ámbar.

## 3. Tipografía

**Roboto** (fuente del sistema Android y la escala MD3 por defecto de Paper). No se cargan fuentes externas: mejor rendimiento, soporte completo de acentos y respeto al tamaño de fuente del sistema.

| Rol MD3 (`variant` de Paper) | Tamaño / interlineado (sp) | Uso |
|------------------------------|----------------------------|-----|
| `headlineSmall` | 24 / 32 | Título del evento en el detalle; título de login. |
| `titleLarge` | 22 / 28 | Título del `Appbar`. |
| `titleMedium` | 16 / 24, peso 500 | Título del evento en la lista; encabezado del día; títulos de sección. |
| `titleSmall` | 14 / 20, peso 500 | Hora en el riel horario (cifras tabulares). |
| `bodyLarge` | 16 / 24 | Campos de formulario, descripción. |
| `bodyMedium` | 14 / 20 | Fecha, lugar y texto secundario. |
| `labelLarge` | 14 / 20, peso 500 | Botones. |
| `labelMedium` | 12 / 16, peso 500 | Chips, atribución del clima. |

- Horas y temperaturas con `fontVariant: ['tabular-nums']` para que las cifras se alineen.
- **Formato de hora**: 24 horas (`HH:mm`, por ejemplo `09:00`, `18:30`) en toda la app, incluidas las etiquetas de accesibilidad.
- Sin `allowFontScaling={false}` en ningún texto. Los diseños se prueban con la fuente del sistema al **200 %**; los textos largos pasan a dos líneas en vez de cortarse.
- Mayúscula solo al inicio de frase (sentence case), también en botones.

## 4. Espaciado, forma y elevación

- **Retícula de 4 dp**. Escala: `4, 8, 12, 16, 24, 32`.
- Margen lateral de pantalla: **16 dp**. Separación entre tarjetas: **8 dp**. Separación entre secciones: **24 dp**. Relleno interno de tarjetas: **16 dp**.
- Áreas táctiles: **mínimo 48 × 48 dp**; `hitSlop` en íconos más pequeños.
- Forma (MD3): tarjetas y diálogos 12 dp / 28 dp; chips 8 dp; FAB 16 dp; campos de texto 4 dp (contorno). Se usa la `roundness` por defecto de Paper.
- Elevación: tarjetas `mode="contained"` o `"outlined"` (sin sombra); solo el FAB y los diálogos se elevan.
- Movimiento: solo las transiciones por defecto de Expo Router y Paper. Si el sistema tiene activada la reducción de animaciones (`AccessibilityInfo.isReduceMotionEnabled`), las transiciones de pantalla se desactivan.

## 5. Principios de diseño UI (rúbrica)

| Principio | Cómo se aplica |
|-----------|----------------|
| **Jerarquía visual** | Un único título por pantalla (`headlineSmall` o `titleLarge`); una sola acción principal por pantalla (FAB o botón `contained`); acciones secundarias en `contained-tonal` o `text`. |
| **Balance** | Calendario arriba y lista del día abajo en partes comparables; en el detalle, la información se apila en una columna con ancho completo, sin columnas desiguales. |
| **Contraste** | Todo texto ≥ 4,5:1 y todo borde o componente de interfaz ≥ 3:1 (tabla 2.2); el cobalto destaca solo lo accionable y el día seleccionado. |
| **Ritmo** | Espaciado constante de la retícula de 4 dp; todas las tarjetas comparten estructura (riel horario → título → lugar → chip de estado). |
| **Proporción** | Escala tipográfica MD3 con saltos claros (24 → 16 → 14 → 12); áreas táctiles de 48 dp; márgenes de 16 dp en todo el ancho. |

## 6. Navegación

Una pila (stack) con Expo Router; sin pestañas, porque hay una sola vista principal. El botón o gesto Atrás de Android siempre vuelve a la pantalla anterior o cierra el diálogo abierto.

```mermaid
flowchart TD
  L[Iniciar sesión] <--> R[Crear cuenta]
  L -->|sesión iniciada| C[Calendario]
  C -->|FAB Nuevo evento| N[Nuevo evento]
  C -->|tocar tarjeta| D[Detalle del evento]
  C -->|Menú ⋮: Importar del calendario| I[Importar del calendario]
  D -->|Appbar: editar| E[Editar evento]
  N -->|Buscar comuna o ciudad| B[Buscar ubicación]
  E -->|Buscar comuna o ciudad| B
  C -->|Menú ⋮: Cerrar sesión| X{¿Cerrar sesión?}
  X -->|Cerrar sesión| L
  X -->|Cancelar| C
```

## 7. Pantallas

Medidas en dp. Los textos en `"…"` son los textos exactos de la UI.

### 7.1 Iniciar sesión y Crear cuenta

```
┌──────────────────────────────┐
│                              │
│  Asisto                      │  headlineSmall, primary
│  Tus eventos y tu asistencia,│  bodyMedium, onSurfaceVariant
│  en un solo lugar            │
│                              │
│  ┌ Email ─────────────────┐  │  TextInput outlined
│  └────────────────────────┘  │
│  ┌ Contraseña ──────── 👁 ┐  │  TextInput + mostrar/ocultar
│  └────────────────────────┘  │
│  HelperText (error)          │
│                              │
│  [      Iniciar sesión     ] │  Button contained, ancho completo
│  [ Crear una cuenta        ] │  Button text
└──────────────────────────────┘
```

- Bajo el nombre "Asisto" va la firma "Tus eventos y tu asistencia, en un solo lugar" (misma en Crear cuenta).
- Crear cuenta: mismos campos + "Confirmar contraseña"; botón "Crear cuenta".
- `keyboardType="email-address"`, `autoComplete` e `textContentType` para que Android ofrezca autocompletar.
- Errores junto al campo (`HelperText type="error"`); errores de servidor en `Snackbar`.
- El botón muestra `loading` y se deshabilita mientras espera la respuesta.

### 7.2 Calendario (pantalla principal)

```
┌──────────────────────────────┐
│ Asisto                   ⋮   │  Appbar: menú de opciones
├──────────────────────────────┤
│  ‹   Diciembre 2026    ›     │
│  L  M  M  J  V  S  D         │  react-native-calendars con el tema
│  1  2  3  4  5  6  7         │  • punto bajo días con eventos
│  …    (17) …                 │  día seleccionado: círculo primary
├──────────────────────────────┤
│  Jueves 17 de diciembre      │  titleMedium
│                              │
│ 09:00 ┃ ┌──────────────────┐ │  riel horario
│       ┃ │ Clase de cálculo │ │  Card: título titleMedium
│       ┃ │ Sala 204         │ │  lugar bodyMedium
│       ┃ │ (✓ Asistí)       │ │  Chip de estado
│       ┃ └──────────────────┘ │
│ 18:30 ┃ ┌──────────────────┐ │
│       ┃ │ Fútbol           │ │
│       ┃ │ (⏲ Asistiré)     │ │
│       ┃ └──────────────────┘ │
│                ╭───────────╮ │
│                │+ Nuevo    │ │  FAB extendido "Nuevo evento"
│                ╰───────────╯ │
└──────────────────────────────┘
```

- **Menú "⋮"** (`Menu` de Paper, `accessibilityLabel` "Más opciones") con dos opciones de texto: "Importar del calendario" y "Cerrar sesión". "Cerrar sesión" pide confirmación con un `Dialog` "¿Cerrar sesión?" con "Cancelar" y "Cerrar sesión".
- Calendario con lunes como primer día y nombres en español; día actual con borde `primary`, día seleccionado relleno `primary` con texto `onPrimary`.
- Días con eventos: punto `primary` bajo el número; en el día seleccionado el punto usa `onPrimary` (`selectedDotColor`) para seguir visible sobre el relleno. El punto solo indica presencia (no estado), y el lector de pantalla anuncia "17 de diciembre, 2 eventos".
- **Riel horario**: columna de 56 dp con la hora de inicio (`titleSmall`, tabular, `HH:mm`) y línea vertical de 2 dp `primary` a la altura de cada tarjeta. Si el evento dura exactamente 24 h desde las 00:00 (día completo importado, `2_DOMAIN.md` 6.2), el riel muestra "Todo el día" en vez de la hora.
- **Eventos de varios días**: aparecen solo en su día de inicio (lista y punto del calendario). El detalle muestra fecha y hora completas de inicio y de término (7.3).
- Lista del día ordenada por hora de inicio. Tocar una tarjeta abre el detalle; la tarjeta entera es un único elemento accesible: "Clase de cálculo, 09:00 a 10:30, Sala 204, estado Asistí".
- FAB extendido con texto (no solo ícono) "Nuevo evento", abajo a la derecha; crea el evento con el día seleccionado como fecha inicial.
- La lista del día tiene un relleno inferior igual a la altura del FAB extendido + 16 dp, para que la última tarjeta pueda quedar completamente visible sobre el FAB.
- Estado vacío: "No hay eventos este día." + "Toca Nuevo evento para crear uno." (`bodyMedium`, centrado).
- Error de carga: tarjeta `errorContainer` con "No se pudieron cargar tus eventos." y botón "Reintentar".

### 7.3 Detalle del evento

```
┌──────────────────────────────┐
│ ←  Evento            ✎   🗑  │  Appbar: editar, eliminar
├──────────────────────────────┤
│ Clase de cálculo             │  headlineSmall
│ (⏲ Asistiré)                 │  Chip de estado
│                              │
│ 🕘 Jue 17 dic · 09:00–10:30  │  bodyMedium + ícono
│ 📍 Sala 204, Edificio B      │  Lugar (si existe)
│                              │
│ Repasar integrales.          │  bodyLarge (descripción)
│                              │
│ Estado                       │  titleMedium
│ [Sin respuesta|Asistiré|Canc]│  SegmentedButtons (allowedStatuses)
│                              │
│ ┌ Clima ───────────────────┐ │  Card (sección de clima)
│ │ ☀ Despejado    24 °C     │ │
│ │ Lluvia: 10 %             │ │
│ │ Providencia, RM, Chile   │ │
│ │ Datos del clima:         │ │  labelMedium, onSurfaceVariant
│ │ Open-Meteo (CC BY 4.0)   │ │
│ └──────────────────────────┘ │
│                              │
│ [📅 Añadir a mi calendario ] │  Button contained-tonal
└──────────────────────────────┘
```

- **Fecha y hora**: siempre inicio y término completos. Mismo día: "Jue 17 dic · 09:00–10:30". Varios días: "Jue 17 dic, 09:00 – Sáb 19 dic, 18:00". Día completo: "Jue 17 dic · Todo el día".
- **Estado**: `SegmentedButtons` con los tres estados permitidos según `allowedStatuses` (2_DOMAIN.md 5.1), cada uno con ícono y texto.
- **"¿Asististe?"**: si el evento ya comenzó y está en `pending` o `going`, sobre el selector aparece una tarjeta `secondaryContainer` con el texto "¿Asististe?" y dos botones: "Asistí" (`contained`) y "No asistí" (`contained-tonal`).
- **Sección de clima**: una sola tarjeta que cambia de contenido según `WeatherState`:

| Estado | Contenido |
|--------|-----------|
| `loading` | `ActivityIndicator` + "Cargando pronóstico…" |
| `success` | Ícono de condición, condición, temperatura (`titleLarge`, tabular), "Lluvia: N %", nombre de la ubicación, atribución. |
| `offline` | "Sin conexión." + último pronóstico guardado con "Consultado a las HH:MM", si existe. |
| `error` | "No se pudo obtener el pronóstico." + botón "Reintentar". |
| `too_far` | "El clima es incierto a más de una semana. Vuelve a consultar cuando falten 7 días o menos para el evento." |
| `started` | "Este evento ya comenzó; no hay pronóstico disponible." |
| `no_location` | "Añade una ubicación para ver el clima." + botón "Añadir ubicación" (abre la edición). |

- Íconos de condición: `weather-sunny`, `weather-partly-cloudy`, `weather-cloudy`, `weather-fog`, `weather-partly-rainy` (llovizna), `weather-rainy`, `weather-snowy`, `weather-pouring` (chubascos), `weather-lightning-rainy`, `help-circle-outline` (desconocido).
- **Calendario del dispositivo**: botón "Añadir a mi calendario"; si ya está vinculado, chip "Ya está en tu calendario" (exportado) o "Ya importado" (importado).
- **Sin calendarios con escritura** (ninguno, o todos de solo lectura): al tocar "Añadir a mi calendario" se muestra "No hay calendarios disponibles para guardar. Añade una cuenta en Ajustes > Cuentas." con botón "Ajustes". Se muestra con el permiso ya concedido; el permiso denegado sigue el flujo de 7.7.
- **Eliminar**: `Dialog` "¿Eliminar este evento?" / "Esta acción no se puede deshacer." con "Cancelar" y "Eliminar" (texto en `error`). Tras eliminar, vuelve al calendario con `Snackbar` "Evento eliminado".

### 7.4 Nuevo evento / Editar evento

```
┌──────────────────────────────┐
│ ✕  Nuevo evento              │  Appbar: cerrar (descarta)
├──────────────────────────────┤
│ ┌ Título * ──────────────┐   │
│ └────────────────────────┘   │
│ ┌ Descripción ───────────┐   │  multiline
│ └────────────────────────┘   │
│ Inicio                       │
│ [ Jue 17 dic ] [ 09:00 ]     │  Button outlined → picker nativo
│ Término                      │
│ [ Jue 17 dic ] [ 10:30 ]     │
│ ┌ Lugar ─────────────────┐   │
│ └────────────────────────┘   │
│ Ubicación para el clima      │  titleMedium
│ [📍 Usar mi ubicación actual]│  Button contained-tonal
│ [🔍 Buscar comuna o ciudad ] │  Button contained-tonal
│ (Providencia, RM, Chile  ✕)  │  Chip con cierre si hay ubicación
│                              │
│ [       Guardar evento     ] │  Button contained, ancho completo
└──────────────────────────────┘
```

- **"Guardar evento" va al final del contenido desplazable, sin pie fijo**, para que el teclado no tape avisos ni botones. Los avisos previos a pedir permisos son `Dialog` (7.7), nunca texto dentro del scroll.
- Campos obligatorios marcados con `*` y anunciados como "obligatorio".
- Botones de fecha y hora con `accessibilityLabel` completo: "Fecha de inicio: jueves 17 de diciembre. Toca para cambiar", "Hora de inicio: 09:00. Toca para cambiar", "Fecha de término: jueves 17 de diciembre. Toca para cambiar", "Hora de término: 10:30. Toca para cambiar".
- Validación al salir del campo y al guardar; errores con `HelperText type="error"` bajo cada campo ("Escribe un título.", "El término debe ser posterior al inicio.").
- Al cambiar el inicio, el término se mueve para mantener la misma duración (por defecto 1 h).
- Contadores de caracteres en título (100) y descripción (1000) con `HelperText`.
- Recordatorio (solo si se implementa 4.10): `SegmentedButtons` "Sin recordatorio / 15 min / 1 h / 1 día".
- Guardar: botón con `loading`; al terminar, `Snackbar` "Evento creado" o "Cambios guardados".
- Sin conexión: `Snackbar` "Sin conexión. Tu evento no se guardó; inténtalo de nuevo." y el formulario conserva lo escrito.
- Cerrar con cambios sin guardar: `Dialog` "¿Descartar los cambios?" con "Seguir editando" y "Descartar".

### 7.5 Buscar ubicación

- `TextInput` con ícono de búsqueda y autofoco: "Comuna o ciudad".
- Resultados en lista: nombre en `bodyLarge`, región y país en `bodyMedium`. Tocar uno lo asigna y vuelve al formulario.
- Estados: menos de 2 caracteres → "Escribe al menos 2 letras."; cargando → `ActivityIndicator`; sin resultados → "No encontramos «texto». Prueba con otro nombre."; error → "No se pudo buscar. Revisa tu conexión." + "Reintentar".

### 7.6 Importar del calendario

- Selector de rango (por defecto: hoy a 30 días) con dos botones de fecha.
- Lista de eventos del dispositivo agrupados por día; cada fila con casilla, título, hora y nombre del calendario.
- Eventos ya importados: fila deshabilitada con chip "Ya importado".
- Botón inferior `contained` "Importar N eventos" (deshabilitado con 0). Al terminar: `Snackbar` "N eventos importados".
- Estado vacío: "No hay eventos en tu calendario en estas fechas."

### 7.7 Permisos

Antes de pedir un permiso del sistema se muestra un `Dialog` explicativo con un solo motivo:

| Permiso | Título | Texto |
|---------|--------|-------|
| Calendario | "Acceso a tu calendario" | "Para añadir este evento a tu calendario o importar los que ya tienes." |
| Ubicación | "Acceso a tu ubicación" | "Para mostrar el clima donde estás. Solo se usa al tocar Usar mi ubicación actual." |
| Notificaciones | "Permitir notificaciones" | "Para avisarte antes de tus eventos." |

Botones: "Continuar" (abre el diálogo del sistema) y "Ahora no". Si se deniega: `Snackbar` "Sin acceso a tu calendario. Puedes activarlo en Ajustes." con acción "Ajustes".

## 8. Mensajes y tono

- Español neutro, tuteo, frases cortas, voz activa.
- Los botones dicen exactamente lo que hacen: "Guardar evento", no "Enviar". La confirmación usa la misma palabra: "Guardar evento" → "Cambios guardados"; "Eliminar" → "Evento eliminado".
- Los errores dicen qué pasó y cómo seguir, sin disculpas: "Email o contraseña incorrectos.", "Ese email ya tiene una cuenta. Inicia sesión.", "Sin conexión. Revisa tu internet e inténtalo de nuevo.", y para cualquier error inesperado de la cuenta: "No se pudo completar la acción. Inténtalo de nuevo más tarde."
- Los estados vacíos invitan a actuar.
- Todos los textos viven en `constants/strings.ts`.

## 9. Accesibilidad: checklist por pantalla

Se revisa en cada pantalla antes de dar una funcionalidad por terminada (`3_STACK.md` §8):

- [ ] Cada elemento interactivo tiene `accessibilityLabel` en español y `testID`. Excepción: en los campos editables el nombre va en `hint` (`AppTextInput`), no en `accessibilityLabel`, porque TalkBack podría leerlo en lugar de lo escrito.
- [ ] Rol y estado correctos (`button`, `checkbox`, `selected`, `disabled`); Paper los aporta, se verifican con TalkBack.
- [ ] Orden de lectura y de foco igual al orden visual; el foco se mueve al título al abrir una pantalla o diálogo.
- [ ] Áreas táctiles ≥ 48 × 48 dp.
- [ ] Contraste según la tabla 2.2; ningún texto en `outline`.
- [ ] El estado del evento se entiende sin color (ícono + texto).
- [ ] Fuente del sistema al 200 %: nada se corta ni se superpone.
- [ ] Tema oscuro revisado con los mismos criterios.
- [ ] Errores de formulario anunciados por TalkBack (`accessibilityLiveRegion="polite"` en `HelperText`).
- [ ] Cambios asíncronos anunciados: carga del clima, `Snackbar` y resultados de búsqueda.
- [ ] Navegable con teclado externo (Tab / Enter) en emulador.
- [ ] La última tarjeta de la lista no queda tapada por el FAB.
- [ ] Con el teclado abierto, ningún mensaje ni botón queda oculto sin poder desplazarse hasta él.
- [ ] Accessibility Scanner de Google sin advertencias.
