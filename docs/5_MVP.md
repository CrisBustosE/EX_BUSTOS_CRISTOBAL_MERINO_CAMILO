# Plan de desarrollo (MVP)

Plan por fases para construir **Asisto** a partir de `1_BRIEF.md`, `2_DOMAIN.md`, `3_STACK.md` y `4_DESIGN.md`. Cada fase termina con algo que se puede ejecutar y verificar; ninguna fase empieza sin que la anterior de la que depende esté terminada.

## 1. Alcance del MVP

El **MVP entregable** son los criterios de aceptación **1–17** de `1_BRIEF.md` §8. El criterio **18** (recordatorios, brief 4.10) es opcional y solo se aborda en la fase 10, si todo lo demás está terminado y probado.

| Hito | Fases | Resultado |
|------|-------|-----------|
| **M1 · Núcleo** | 0–5 | Cuenta, CRUD de eventos, calendario y estados, con RLS probada. La app ya es usable. |
| **M2 · Integraciones** | 6–7 | Ubicación, clima y calendario del dispositivo (periféricos y API externa de la rúbrica). |
| **M3 · Calidad y entrega** | 8–9, 11 | Accesibilidad, E2E con Appium, APK release e informe. |
| Opcional | 10 | Recordatorios locales. |

```mermaid
flowchart LR
  F0[0 Base del proyecto] --> F1[1 Base de datos y RLS]
  F0 --> F3[3 Dominio puro]
  F1 --> F2[2 Autenticación]
  F2 --> F4[4 Eventos y calendario]
  F3 --> F4
  F4 --> F5[5 Estado del evento]
  F4 --> F6[6 Ubicación y clima]
  F4 --> F7[7 Calendario del dispositivo]
  F5 --> F8[8 Permisos y accesibilidad]
  F6 --> F8
  F7 --> F8
  F8 --> F9[9 E2E y APK release]
  F9 --> F10[10 Recordatorios opcional]
  F9 --> F11[11 Entrega]
  F10 -.-> F11
```

Las fases 1 y 3 pueden avanzar en paralelo; 5, 6 y 7 también, una vez terminada la 4.

## 2. División del trabajo y calendario

Equipo: **Cristóbal Bustos** y **Camilo Meriño**. Entrega: viernes 25 de diciembre de 2026 (confirmar). Objetivo interno: **todo terminado el miércoles 23**; el jueves 24 queda como margen y no se planifica trabajo para ese día.

### 2.1 Responsables por fase

| Fase | Responsable | Depende de | Fechas objetivo |
|------|-------------|------------|-----------------|
| 0 · Base del proyecto | Cristóbal | — | jue 17 – vie 18 |
| 1 · Base de datos y RLS | Camilo | — (puede empezar antes de que termine la 0) | vie 18 |
| 3 · Dominio puro | Camilo | — (solo TypeScript y Jest) | vie 18 – sáb 19 |
| 2 · Autenticación | Cristóbal | 0, 1 | vie 18 – sáb 19 |
| 4 · Eventos y calendario | Cristóbal | 2, 3 | sáb 19 – dom 20 |
| 5 · Estado del evento | Cristóbal | 4 | dom 20 |
| 6 · Ubicación y clima | Camilo | 3; la integración en el detalle, de 4 | sáb 19 – lun 21 |
| 7 · Calendario del dispositivo | Cristóbal | 4 | lun 21 – mar 22 |
| E2E incremental (spec por fase cerrada) | Camilo | 2 | desde sáb 19 |
| 8 · Permisos y accesibilidad | Ambos (cada uno sus pantallas) | 5, 6, 7 | mar 22 |
| 9 · Corridas finales E2E y APK release | Camilo | 8 | mar 22 – mié 23 |
| 10 · Recordatorios (opcional) | Quien tenga tiempo | 9 | solo si 0–9 están terminadas el martes 22 |
| 11 · Entrega | Ambos | 9 | mié 23 |
| Informe (tarea paralela) | Ver 2.3 | — | desde vie 18 |

**Hitos:** M1 (fases 0–5) el **domingo 20**; M2 (fases 6–7) el **martes 22**; M3 (fases 8, 9 y 11) el **miércoles 23**.

**Fase 6 sin esperar a la 4:** Camilo construye y prueba con Jest `services/openMeteo.ts`, la caché, `useForecast` y `WeatherSection` de forma aislada; la integración en la pantalla de detalle se hace cuando la fase 4 esté en `main`.

**E2E incremental:** el paquete `e2e/` se crea apenas la fase 2 esté en `main` (reutilizando la estructura de la EVA 3), con un smoke y el flujo de login. Cada fase cerrada agrega su spec. La fase 9 queda solo para las corridas finales verificadas.

### 2.2 Reglas de coordinación

- **Archivos con dueño** (para evitar conflictos):
  - Cristóbal: `app/_layout.tsx`, `app/(app)/_layout.tsx`, `theme/`, `lib/`, `package.json` raíz.
  - Camilo: `supabase/migrations/`, `__tests__/security/`, `e2e/`.
  - Si alguien necesita cambiar un archivo del otro, lo hace en un PR pequeño y avisa antes.
- **`constants/strings.ts`**: cada uno agrega sus textos en una sección propia, marcada con un comentario por pantalla, para que los merges no choquen.
- **Dependencias**: se instalan en el PR de la fase que las necesita, con `npx expo install`. Después de cada merge en `main`, el otro hace `git pull` y `npm install` antes de seguir.
- **Casillas de este documento**: cada uno marca solo las de sus fases, en el mismo PR que completa la tarea.
- **Base de datos**: solo Camilo crea migraciones. Si una fase necesita un cambio de esquema, se pide en el chat del equipo.
- **Fusiones**: cada PR lo revisa el otro integrante antes de fusionar (merge commit). Si el otro no está disponible y el PR bloquea trabajo, el autor puede fusionarlo y avisar.
- **Sincronización diaria** (21:00): un mensaje con qué se fusionó, qué sigue y qué está bloqueado.

### 2.3 Informe y README

El informe vale 34 de los 100 puntos solo en conceptos, patrones y comparación, y no depende del código. Se escribe en paralelo desde el viernes 18, primero en el README (sección por sección) y al final se condensa al Word/PDF de 6 páginas.

| Sección | Responsable | Base | Fecha objetivo |
|---------|-------------|------|----------------|
| Conceptos del framework | Camilo | `3_STACK.md` §2.1 | sáb 19 |
| Patrones de diseño, con ejemplos del código real | Camilo | `3_STACK.md` §2.2 + código de `domain/`, `services/`, `hooks/` | lun 21 |
| Comparación con otros frameworks | Camilo | `3_STACK.md` §2.3 | sáb 19 |
| Principios de diseño UI y componentes, con capturas | Cristóbal | `4_DESIGN.md` §5, §7 | mar 22 |
| Periféricos, APIs y optimización | Camilo (clima) y Cristóbal (calendario) | `3_STACK.md` §3.5, §3.6 | mar 22 |
| Pruebas, resultados y limitaciones | Camilo | evidencias de `docs/evidencia/` | mié 23 |
| Alcance y decisiones (indicaciones del profesor) | Cristóbal | `1_BRIEF.md` §6, §7 | vie 18 |
| Portada, formato y condensación a 6 páginas | Cristóbal | formato de `Examen.pdf` | mié 23 |

### 2.4 Si el tiempo no alcanza

Orden de recorte, de lo primero que se deja fuera a lo último:

1. Fase 10 (recordatorios).
2. Importar del calendario (queda solo exportar; la importación se documenta como trabajo futuro).
3. Accessibility Scanner y teclado externo (se mantiene TalkBack en los flujos principales).
4. Specs E2E de calendario (se cubren con Jest y una validación manual con capturas).

Nunca se recorta: RLS y su prueba, el CRUD, el clima con sus estados, ni el informe.

## 3. Reglas para todas las fases

- Cada fase cumple la **definición de terminado** de `3_STACK.md` §8.
- Al cerrar una fase: `npm run typecheck`, `npm run lint` y `npm test` en verde; `npm run test:rls` si la fase tocó la base de datos.
- Cada pantalla nueva pasa la checklist de `4_DESIGN.md` §9 antes de cerrar la fase.
- Las casillas de este documento se marcan en el mismo PR que completa la tarea; es el registro de avance del proyecto.
- Ningún commit sin confirmación del equipo. Cada fase se trabaja en su propia rama desde `main` y se integra con PR (flujo en `AGENTS.md` §10).
- Al cerrar cada fase se guardan sus evidencias en `docs/evidencia/` y sus capturas en `docs/img/` (no al final del proyecto). Las cifras del informe salen solo de esas evidencias.

## 4. Fases

### Fase 0 · Base del proyecto

**Objetivo:** proyecto que compila y abre en el emulador con el tema de Asisto.

- [x] Inicializar Git en `C:\dev\asisto` con la rama `main` (incluye `docs/` y `AGENTS.md`).
- [x] Crear el proyecto Expo con TypeScript en `C:\dev\asisto` (`3_STACK.md` §3.7).
- [x] `tsconfig` en modo `strict`; ESLint (config Expo) + Prettier; scripts de `3_STACK.md` §7.
- [x] Expo Router con los grupos `(auth)` y `(app)` vacíos (`3_STACK.md` §4).
- [x] React Native Paper con temas MD3 claro y oscuro en `theme/` con los roles de `4_DESIGN.md` §2.1 (incluido `success`), según `useColorScheme`.
- [x] `constants/strings.ts` para todos los textos de la UI.
- [x] `.env.example` con `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`; `.env`, `.env.test`, `android/` y `docs/requerimientos/` (PDF del curso, solo locales) en `.gitignore`.
- [x] Validación de variables al iniciar: si falta alguna, pantalla de error clara (`3_STACK.md` §3.7).
- [x] `TanStack Query` (`QueryClientProvider`) y `PaperProvider` en el layout raíz.
- [x] Jest: `jest.config.js` (ignora `__tests__/security`) y `jest.rls.config.js` (`testMatch` solo `__tests__/security/**`).
- [x] `npx expo prebuild` + `npx expo run:android`: el development build abre en el emulador.

**Terminado cuando:** la app abre en el emulador con el tema correcto en claro y oscuro, y falla con un mensaje claro si falta `.env`.

### Fase 1 · Base de datos y RLS

**Objetivo:** tabla `events` segura y verificada.
**Criterios:** 4 (restricciones), 7.

- [x] Migración `supabase/migrations/*_create_events.sql` según `2_DOMAIN.md` §7.1: columnas, `check`, índice `(user_id, starts_at)`, RLS con `(select auth.uid()) = user_id` en `select`, `insert`, `update` y `delete`.
- [x] Aplicar la migración con Supabase CLI.
- [x] `npm run db:types` → `types/database.ts`.
- [x] Usuarios de prueba A y B creados y confirmados desde el panel; credenciales en `.env.test`.
- [x] `__tests__/security/rls.test.ts` (`3_STACK.md` §6.3): B no lee, edita ni borra eventos de A; insertar con `user_id` ajeno falla; los `check` rechazan título vacío, término <= inicio, `status` inválido y ubicación incompleta. Borra al final los eventos que crea.
- [x] Advisors de seguridad de Supabase sin alertas.

**Terminado cuando:** `npm run test:rls` pasa.

### Fase 2 · Autenticación

**Objetivo:** registro, inicio y cierre de sesión con sesión persistente.
**Criterios:** 1, 2.
**Diseño:** `4_DESIGN.md` §7.1, §8.

- [x] `lib/supabase.ts` con `AsyncStorage` y `autoRefreshToken` ligado a `AppState` (`3_STACK.md` §3.3).
- [x] `AuthProvider` con la sesión; guarda de ruta en `(app)/_layout.tsx`.
- [x] Pantallas Iniciar sesión y Crear cuenta con React Hook Form + Zod, `HelperText` por campo y `Snackbar` para errores de servidor.
- [x] Mensajes para credenciales inválidas, email ya registrado y sin conexión.
- [x] Menú "⋮" del calendario con "Cerrar sesión" y `Dialog` de confirmación (`4_DESIGN.md` §7.2).
- [x] Pruebas Jest de los formularios (validación y errores).

**Terminado cuando:** se puede crear cuenta, iniciar sesión, cerrar la app, reabrirla con la sesión activa y cerrar sesión.

### Fase 3 · Dominio puro

**Objetivo:** reglas de `2_DOMAIN.md` como funciones puras probadas, sin React.

- [x] Tipos de dominio en `domain/` (`Event`, `EventStatus`, `WeatherLocation`, `Forecast`, `WeatherState`, `CalendarLink`, …) y mapeo `snake_case` ↔ `camelCase`.
- [x] Esquema Zod del evento (`2_DOMAIN.md` §3.2): título 1–100, descripción ≤ 1000, lugar ≤ 200, `endsAt > startsAt`, ubicación todo o nada, vacío → `null`.
- [x] `allowedStatuses(event, now)` y `needsAttendanceAnswer(event, now)` (`2_DOMAIN.md` §5.1).
- [x] `resolveWeatherState(...)` con el orden de `2_DOMAIN.md` §6.4.
- [x] `forecastHour(startsAt)` y `forecastCacheKey(lat, lon, forecastHour)`.
- [x] Mapeo de códigos WMO → `WeatherCondition` → etiqueta en español e ícono (`4_DESIGN.md` §7.3).
- [x] `geocodingResultToLocation(result)` (`2_DOMAIN.md` §4.3).
- [x] Formato de fechas: `HH:mm`, día completo ("Todo el día"), varios días (`4_DESIGN.md` §3, §7.2, §7.3).
- [x] `fireAt(event)` (solo se usa en la fase 10, pero es puro y barato).
- [x] Pruebas Jest de cada función, con casos límite: exactamente `startsAt == now`, exactamente 7 días, evento de 24 h desde 00:00, evento de varios días.

**Terminado cuando:** todas las ramas de `2_DOMAIN.md` §5.1 y §6.4 tienen prueba.

### Fase 4 · Eventos y calendario

**Objetivo:** CRUD completo de eventos con la vista de calendario.
**Criterios:** 3, 4, 5, 6.
**Diseño:** `4_DESIGN.md` §7.2, §7.3, §7.4.

- [x] `services/events.ts`: listar por rango del mes (solo columnas necesarias), obtener, crear, editar, eliminar.
- [x] Hooks `useEvents(month)`, `useEvent(id)` y mutaciones con invalidación de caché.
- [x] Calendario mensual (`react-native-calendars`) con tema MD3: lunes primero, español, punto en días con eventos (`selectedDotColor` = `onPrimary`), anuncio "17 de diciembre, 2 eventos".
- [x] Lista del día con riel horario, "Todo el día", eventos de varios días solo en su día de inicio, relleno inferior para el FAB.
- [x] Estados vacío y de error con "Reintentar".
- [x] FAB extendido "Nuevo evento" con el día seleccionado como fecha inicial.
- [x] Formulario nuevo/editar: campos, selectores nativos de fecha y hora con `accessibilityLabel` completo, término que conserva la duración, contadores, "Guardar evento" al final del scroll, `Dialog` de descartar cambios.
- [x] Detalle: título, chip de estado, fecha y hora completas, lugar, descripción; eliminar con `Dialog` y `Snackbar` "Evento eliminado".
- [x] Sin conexión (NetInfo): crear, editar y eliminar muestran el mensaje y conservan el formulario.
- [x] Pruebas Jest: formulario (errores por campo), tarjeta (etiqueta accesible), lista vacía.

**Terminado cuando:** los criterios 3–6 se cumplen en el emulador.

### Fase 5 · Estado del evento

**Objetivo:** cambiar el estado según el momento del evento.
**Criterios:** 8.
**Diseño:** `4_DESIGN.md` §2.3, §7.3.

- [ ] Chip de estado con ícono + texto y colores de `4_DESIGN.md` §2.3; título tachado para `cancelled` en la lista.
- [ ] `SegmentedButtons` con `allowedStatuses`.
- [ ] Tarjeta "¿Asististe?" para eventos iniciados en `pending` o `going`.
- [ ] Actualización optimista con reversión si falla (`3_STACK.md` §3.5).
- [ ] Pruebas Jest del selector antes y después del inicio.

**Terminado cuando:** el criterio 8 se cumple, incluido el cambio de opciones al pasar la hora de inicio.

### Fase 6 · Ubicación y clima

**Objetivo:** ubicación para el clima y pronóstico en el detalle.
**Criterios:** 11, 12, 13, 14.
**Diseño:** `4_DESIGN.md` §7.3, §7.4, §7.5, §7.7.

- [ ] `services/openMeteo.ts`: Forecast (`hourly=temperature_2m,precipitation_probability,weather_code`, `timezone=GMT`, `forecast_days=8`) y Geocoding (`language=es`), con `AbortController` y timeout de 10 s.
- [ ] Caché persistente `forecastCache` en AsyncStorage (TTL 1 h, clave de `2_DOMAIN.md` §3.5) + limpieza de entradas pasadas al abrir la app.
- [ ] Hook `useForecast(event)` que usa `resolveWeatherState` y nunca llama a la API en `no_location`, `started`, `too_far` u `offline`.
- [ ] `WeatherSection` con los 7 estados, "Reintentar", "Consultado a las HH:MM" y la atribución "Datos del clima: Open-Meteo (CC BY 4.0)".
- [ ] "Usar mi ubicación actual": `Dialog` de permiso → `expo-location` → geocodificador del sistema.
- [ ] "Buscar comuna o ciudad": pantalla con debounce de 400 ms, mínimo 2 caracteres y sus estados.
- [ ] Chip de ubicación con opción de quitarla.
- [ ] Pruebas Jest: cliente con `fetch` simulado (éxito, timeout, error, hora ausente → `too_far`), caché con TTL, `WeatherSection` en cada estado.

**Terminado cuando:** los criterios 11–14 se cumplen y, para un evento a más de 7 días, no sale ninguna petición a Open-Meteo.

### Fase 7 · Calendario del dispositivo

**Objetivo:** exportar e importar con el calendario de Android.
**Criterios:** 9, 10.
**Reglas:** `2_DOMAIN.md` §6.2, §7.2. **Diseño:** `4_DESIGN.md` §7.3, §7.6, §7.7.

- [ ] **Primera tarea · prueba de factibilidad (máx. 30 min)**: crear un calendario `LOCAL` con `adb shell content insert` como adaptador de sincronización (`caller_is_syncadapter=true`). Registrar el resultado real (comandos y salida) en `docs/evidencia/`. Define la estrategia E2E de `3_STACK.md` §6.2.
- [ ] `services/storage.ts`: `calendarLinks:{userId}` en AsyncStorage.
- [ ] `services/deviceCalendar.ts` con `expo-calendar`: listar calendarios con escritura, crear, actualizar, eliminar y leer eventos por rango (incluidas repeticiones).
- [ ] Exportar desde el detalle (elegir calendario si hay varios); chip "Ya está en tu calendario".
- [ ] Sin calendarios con escritura: mensaje "No hay calendarios disponibles para guardar. Añade una cuenta en Ajustes > Cuentas." con botón "Ajustes" (distinto de permiso denegado).
- [ ] Propagación de vínculos `exported`: editar, eliminar y prefijo "Cancelado: "; si el evento del dispositivo ya no existe, quitar vínculo y avisar.
- [ ] Pantalla Importar: rango (hoy a 30 días), lista agrupada por día, filas ya importadas deshabilitadas, "Importar N eventos", día completo a 00:00–00:00, repeticiones con `deviceEventId` compuesto.
- [ ] Eliminar un evento importado solo quita el vínculo.
- [ ] Pruebas Jest con `expo-calendar` simulado: duplicados, recurrentes, día completo, evento borrado fuera de la app, sin calendarios con escritura. **Son la prueba de las reglas de vínculos.**
- [ ] Setup E2E del calendario según el resultado de la prueba de factibilidad (`3_STACK.md` §6.2).
- [ ] Validación manual, una vez, con la cuenta de Google de prueba: exportar e importar; capturas en `docs/img/`.

**Terminado cuando:** los criterios 9 y 10 se cumplen en el emulador, las pruebas Jest de vínculos pasan y hay evidencia de la validación manual con la cuenta de prueba.

### Fase 8 · Permisos, accesibilidad y pulido

**Objetivo:** la app completa cumple diseño y accesibilidad.
**Criterios:** 15, 16, 17.

- [ ] `Dialog` previo a cada permiso y `Snackbar` con acción "Ajustes" al denegar (`4_DESIGN.md` §7.7).
- [ ] Checklist `4_DESIGN.md` §9 en todas las pantallas, en claro y oscuro.
- [ ] TalkBack en los flujos principales; fuente del sistema al 200 %; teclado externo.
- [ ] Pasada manual con voz de TalkBack (orden de foco y lectura de la tarjeta del evento, el calendario, el formulario y el detalle); en la fase 4 solo se revisó el árbol de accesibilidad (`docs/evidencia/fase4.md`).
- [ ] Accessibility Scanner de Google sin advertencias.
- [ ] Reducción de animaciones respetada.
- [ ] Revisión de textos contra `4_DESIGN.md` §8.

**Terminado cuando:** la checklist está completa en todas las pantallas.

### Fase 9 · Pruebas E2E y APK release

**Objetivo:** flujos completos probados con Appium sobre el APK release.
**Referencia:** `3_STACK.md` §6.2.

- [ ] `cd android && gradlew assembleRelease` → APK en `android/app/build/outputs/apk/release/`.
- [ ] Paquete `e2e/` con su `package.json`, `APPIUM_HOME` local, Appium 3.x + UiAutomator2 + WebdriverIO 9.
- [ ] Helpers `resetApp`, permisos y `adb`; hook `afterTest` con captura y page source.
- [ ] Specs `*.e2e.ts` de los 6 flujos de `3_STACK.md` §6.2.
- [ ] Reglas de método: sha256 del APK instalado antes y después, arranque en frío antes de las corridas finales, logs con nombre único, `pm revoke` solo en el setup.
- [ ] Corrida final completa en verde con logs guardados.

**Terminado cuando:** los 6 flujos pasan en una corrida final en frío sobre el APK verificado.

### Fase 10 · Recordatorios (opcional)

**Solo si** las fases 0–9 están terminadas.
**Criterios:** 18. **Reglas:** `2_DOMAIN.md` §6.3.

- [ ] `expo-notifications` con `Dialog` de permiso al activar el primer recordatorio.
- [ ] `SegmentedButtons` en el formulario; columna `reminder_offset_minutes`.
- [ ] `reminders:{userId}`: programar, reprogramar al editar, anular al eliminar o cancelar, anular al cerrar sesión y reprogramar al iniciar.
- [ ] Pruebas Jest con `expo-notifications` simulado.

Si no se implementa, el criterio 18 pasa a "Fuera de alcance" en `1_BRIEF.md`.

### Fase 11 · Entrega

**Referencia:** `docs/requerimientos/Examen.pdf` (formato de entrega; PDF solo local, el formato queda resumido abajo).

- [ ] `npm audit --omit=dev` sin vulnerabilidades altas ni críticas; las de desarrollo, documentadas.
- [ ] Verificación final: `typecheck`, `lint`, `test`, `test:rls` y E2E en verde.
- [ ] APK release final y su sha256.
- [ ] Informe (Word o PDF, 6 páginas, Arial 12, interlineado 1,15, justificado, páginas numeradas, portada con asignatura, logo, profesor e integrantes), con los temas de la sección 6 y el reparto de 2.3.
- [ ] Archivo `EX_BUSTOS_CRISTOBAL_MERINO_CAMILO` (informe) y proyecto completo en `.rar` o ruta de Git.

## 5. Trazabilidad: criterios de aceptación

| Criterio (`1_BRIEF.md` §8) | Fase | Evidencia |
|----------------------------|------|-----------|
| 1 Registro, login, sesión persistente | 2 | Appium flujo 1 |
| 2 Errores de auth comprensibles | 2 | Jest formularios |
| 3 Crear evento | 4 | Appium flujo 2 |
| 4 Validaciones | 1, 3, 4 | Jest Zod + `test:rls` (`check`) + Appium flujo 2 |
| 5 Editar y eliminar | 4 | Appium flujo 2 |
| 6 Sin conexión conserva el formulario | 4 | Jest + prueba manual |
| 7 Aislamiento entre usuarios (RLS) | 1 | `test:rls` |
| 8 Estados antes y desde el inicio | 3, 5 | Jest `allowedStatuses` + Appium flujo 3 |
| 9 Exportar y propagar | 7 | Jest vínculos + Appium flujo 4 |
| 10 Importar sin duplicados, recurrentes | 7 | Jest vínculos + Appium flujo 4 |
| 11 Ubicación por GPS o búsqueda | 6 | Appium flujo 5 + prueba manual GPS |
| 12 Estados del clima y atribución | 3, 6 | Jest `resolveWeatherState` + `WeatherSection` |
| 13 Sin petición a más de 7 días | 3, 6 | Jest `useForecast` |
| 14 Caché de 1 h persistente | 6 | Jest caché |
| 15 Permiso denegado | 8 | Appium flujo 6 |
| 16 Android + Material Design 3 | 0, 8 | Revisión con `4_DESIGN.md` |
| 17 TalkBack | 8 | Checklist §9 + Accessibility Scanner |
| 18 Recordatorios (opcional) | 10 | Jest + prueba manual |

## 6. Trazabilidad: rúbrica

| Indicador de la rúbrica | Dónde se evidencia |
|-------------------------|--------------------|
| Conceptos del framework | Informe, a partir de `3_STACK.md` §2.1. |
| Patrones de diseño | Informe con ejemplos del código, `3_STACK.md` §2.2. |
| Comparación con otros frameworks | Informe, `3_STACK.md` §2.3. |
| Principios de diseño UI | `4_DESIGN.md` §5 + capturas en el informe. |
| Componentes de UI comunes | Fases 2, 4–7 (botones, menú, formularios, listas, navegación). |
| Interfaces intuitivas | `4_DESIGN.md` §7–§8 + fase 8. |
| Periféricos del dispositivo | Fases 6 (GPS) y 7 (calendario); 10 (notificaciones) si se hace. |
| Integración con servicios web y APIs | Fases 1, 2, 4 (Supabase) y 6 (Open-Meteo). |
| Optimización de la comunicación | `3_STACK.md` §3.5: caché, `staleTime`, optimismo, timeout, debounce, consultas por rango. |

## 7. Riesgos

| Riesgo | Mitigación |
|--------|------------|
| Rutas largas en Windows rompen la compilación nativa | Proyecto en `C:\dev\asisto` (`3_STACK.md` §3.7). |
| Falta `.env` al compilar el APK | Validación de variables al iniciar (fase 0). |
| Diferencias entre calendarios de Android (cuentas de solo lectura, repeticiones) | Solo calendarios con escritura para exportar; pruebas Jest con casos de repetición (fase 7). |
| Pruebas E2E inestables | Reglas de método de `3_STACK.md` §6.2; `testID` en todo lo interactivo. |
| Tiempo insuficiente | Recordatorios al final y opcionales; M1 ya es una app usable. |
