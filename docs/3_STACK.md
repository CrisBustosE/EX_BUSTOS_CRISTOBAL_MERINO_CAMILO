# Stack tecnológico

Tecnologías, convenciones y definición de terminado para la app descrita en `1_BRIEF.md` y modelada en `2_DOMAIN.md`. El stack es libre por indicación del profesor; reemplaza a Ionic/Capacitor indicado en `docs/requerimientos/Examen.pdf`.

Las versiones exactas se fijan en `package.json` al crear el proyecto, usando la última SDK estable de Expo y las versiones de cada librería que esa SDK declara compatibles (`npx expo install`).

## 1. Resumen

| Capa | Tecnología | Uso |
|------|------------|-----|
| Framework | **React Native + Expo** (SDK estable, CNG / prebuild) | App nativa Android desde un solo código TypeScript. |
| Lenguaje | **TypeScript** en modo `strict` | Todo el código. |
| Plataforma objetivo | **Android** | Emulador Android Studio y dispositivo físico. |
| Navegación | **Expo Router** | Navegación basada en archivos (stack + rutas protegidas). |
| UI | **React Native Paper** (tema MD3) | Componentes Material Design 3; tema claro/oscuro con roles de color personalizados. |
| Backend | **Supabase** (`@supabase/supabase-js`) | Auth email/contraseña + tabla `events` vía API REST con RLS. |
| API externa | **Open-Meteo** (Forecast + Geocoding) vía `fetch` | Pronóstico y búsqueda de comuna/ciudad. |
| Estado de servidor y caché | **TanStack Query** | Peticiones, caché en memoria, reintentos, estados de carga/error. |
| Formularios y validación | **React Hook Form + Zod** | Formularios de auth y evento; reglas de `2_DOMAIN.md` 3.2. |
| Almacenamiento local | **AsyncStorage** | Sesión de Supabase, `calendarLinks`, `reminders`, `forecastCache`. |
| Conectividad | **@react-native-community/netinfo** | Estados `offline` y mensajes sin conexión. |
| Calendario mensual | **react-native-calendars** | Vista mensual con días marcados. |
| Fechas | **date-fns** | Cálculos de ventana de 7 días, truncado a la hora, formato local. |
| Periféricos | **expo-calendar**, **expo-location**, **expo-notifications** (opcional) | Calendario nativo, GPS + geocodificador del sistema, recordatorios locales. |
| Pruebas unitarias/componentes | **Jest** (`jest-expo`) + **React Native Testing Library** | Lógica de dominio, servicios y pantallas. |
| Pruebas de RLS | **Jest** (suite separada) contra el proyecto Supabase | Aislamiento entre usuarios y `check` constraints. |
| Pruebas E2E | **Appium 3.x** (driver UiAutomator2) + **WebdriverIO 9** | Flujos completos en emulador Android; paquete `e2e/` separado. |
| Calidad | **ESLint** (config Expo) + **Prettier** + `tsc --noEmit` | Lint, formato y tipos. |
| Base de datos | **Supabase CLI** | Solo migraciones SQL versionadas y generación de tipos. |
| Build | **`npx expo prebuild`** + **`npx expo run:android`** / **Gradle** | Development build local; APK release con `gradlew assembleRelease`. |

> No se usa Expo Go: `expo-notifications` y el acceso completo a calendario requieren un **development build**. Todas las pruebas manuales corren sobre el development build local y las E2E sobre el APK release.

## 2. Justificación (rúbrica: conceptos, patrones y comparación)

### 2.1 Arquitectura de React Native + Expo

- **React** define la UI como árbol de componentes funcionales; el estado cambia → React recalcula la vista.
- **React Native** traduce esos componentes a vistas nativas Android (no WebView). La Nueva Arquitectura (JSI, Fabric, TurboModules) comunica JavaScript y código nativo sin el antiguo bridge asíncrono.
- **Expo** aporta la SDK de módulos nativos (calendario, ubicación, notificaciones) y la configuración nativa generada desde `app.config.ts` (Continuous Native Generation con `expo prebuild`).
- **Expo Router** mapea archivos de `app/` a pantallas.

### 2.2 Patrones de diseño usados

| Patrón | Dónde |
|--------|-------|
| Componentes y composición | Pantallas formadas por componentes reutilizables (`EventCard`, `StatusChip`, `WeatherSection`). |
| Hooks personalizados | `useEvents`, `useForecast`, `useCalendarLink`: encapsulan lógica y efectos. |
| Provider / Context | `AuthProvider` (sesión), `QueryClientProvider` (caché), `PaperProvider` (tema). |
| Repositorio / servicio | `services/` aísla Supabase, Open-Meteo y APIs nativas de la UI. |
| Funciones puras de dominio | `domain/`: `allowedStatuses`, `resolveWeatherState`, `forecastCacheKey`, sin dependencias de React. |
| Observer | TanStack Query y NetInfo notifican cambios a los componentes suscritos. |
| Guardas de ruta | Layout de Expo Router redirige a login si no hay sesión. |

### 2.3 Comparación con otros frameworks

| Criterio | React Native + Expo | Ionic + Capacitor | Flutter | Kotlin nativo |
|----------|---------------------|-------------------|---------|---------------|
| Render | Vistas nativas | WebView (HTML/CSS) | Motor de render propio (Skia/Impeller) | Vistas nativas (Views / Jetpack Compose) |
| Lenguaje | TypeScript | TypeScript + HTML/CSS | Dart | Kotlin |
| Rendimiento UI | Alto: dibuja vistas nativas; la lógica JS se comunica con ellas vía JSI | Medio: la UI es HTML dentro de una WebView, con una capa extra entre app y sistema | Alto: pinta cada píxel con su propio motor, sin depender de vistas del sistema | Máximo: código y vistas nativas sin capa intermedia |
| Biblioteca de UI Material | React Native Paper | Componentes de Ionic (modo `md`) | Material widgets de Flutter | Jetpack Compose Material 3 |
| Acceso a periféricos | Módulos Expo | Plugins Capacitor | Plugins | Directo |
| Multiplataforma | Android, iOS, web | Android, iOS, web | Android, iOS, web, desktop | Android (Kotlin Multiplatform permite compartir lógica con otras plataformas) |
| Curva para el equipo | Baja (React/TS) | Baja (web) | Media (Dart) | Alta |
| Debilidad | Dependencias nativas a veces desalineadas | Rendimiento y sensación menos nativa | Ecosistema y lenguaje propios | La UI de cada plataforma se escribe aparte; más código y más curva para un equipo web |

Se elige React Native + Expo por UI nativa, TypeScript, módulos de periféricos mantenidos por Expo y tooling de pruebas maduro. EAS Build (servicio en la nube de Expo) es una alternativa para compilar; en este proyecto se compila localmente (ver 3.7).

## 3. Decisiones por área

### 3.1 UI y Material Design 3

- **React Native Paper** con tema **MD3** (`MD3LightTheme` / `MD3DarkTheme`), elegido según el esquema del sistema (`useColorScheme`).
- Roles de color personalizados en `theme/` (`primary`, `onPrimary`, `primaryContainer`, `surface`, `surfaceVariant`, `error`, …) sobre los temas base de Paper; tipografía y espaciado de MD3 que ya trae Paper.
- Componentes de Paper: `Appbar`, `FAB`, `Card`, `Button` (`contained` / `contained-tonal` / `text`), `TextInput`, `HelperText`, `Dialog`, `Snackbar`, `Chip`, `SegmentedButtons`, `ActivityIndicator`.
- `components/ui/` solo contiene envoltorios propios cuando hacen falta (por ejemplo, un `TextInput` conectado a React Hook Form con su `HelperText`).
- Selectores de fecha y hora nativos de Android (`@react-native-community/datetimepicker`).
- Íconos: `@expo/vector-icons` (MaterialCommunityIcons, los mismos que usa Paper).

### 3.2 Accesibilidad (WCAG 2.1 AA)

- Paper aporta roles y estados accesibles en sus componentes; igualmente todo elemento interactivo lleva **`accessibilityLabel`** y **`testID`** explícitos. Excepción: los campos editables llevan el nombre en `hint` (`AppTextInput`), sin `accessibilityLabel` (`4_DESIGN.md` §9).
- Áreas táctiles ≥ 48×48 dp (tamaños de Paper o `hitSlop` donde no alcancen).
- Sin tamaños de fuente fijos que impidan el escalado del sistema.
- Contraste verificado sobre los roles de color del tema en modo claro y oscuro.
- Verificación: TalkBack manual en emulador + **Accessibility Scanner** de Google en las pantallas principales; checklist en `4_DESIGN.md`.

### 3.3 Supabase

- Cliente único en `lib/supabase.ts` con `AsyncStorage` como almacenamiento de sesión y `autoRefreshToken` ligado al estado de la app (`AppState`).
- Variables `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` en `.env` (no versionado; `.env.example` sí).
- Las variables `EXPO_PUBLIC_` **quedan incluidas dentro del APK y son públicas**. Por eso solo se usa la anon/publishable key (nunca la `service_role`), y **la protección real de los datos es RLS**.
- Esquema y RLS en `supabase/migrations/*.sql` según `2_DOMAIN.md` 7.1.
- Tipos generados con `supabase gen types typescript` en `types/database.ts`.
- Consultas acotadas: el calendario pide solo el rango del mes visible (`starts_at` entre inicio y fin del mes) usando el índice `(user_id, starts_at)`.

### 3.4 Open-Meteo

- Cliente en `services/openMeteo.ts` con `fetch` + `AbortController` (timeout 10 s).
- Forecast: `hourly=temperature_2m,precipitation_probability,weather_code`, `timezone=GMT`, `forecast_days=8`.
- Geocoding: `language=es`, búsqueda con debounce de 400 ms y mínimo 2 caracteres.
- Caché persistente `forecastCache` en AsyncStorage (TTL 1 h) + caché en memoria de TanStack Query.
- Atribución "Datos del clima: Open-Meteo (CC BY 4.0)" bajo el pronóstico.

### 3.5 Optimización de la comunicación con APIs (rúbrica)

- Caché en memoria (TanStack Query) y persistente (pronóstico).
- `staleTime` por consulta; sin peticiones repetidas al volver a una pantalla.
- Actualización optimista al cambiar estado de un evento, con reversión si falla.
- Timeout, reintento manual y detección de conexión antes de pedir datos.
- Debounce en la búsqueda de ciudades.
- Selección de columnas y rango de fechas en Supabase en vez de traer todos los eventos.

### 3.6 Periféricos del dispositivo

| Módulo | Uso | Permiso Android |
|--------|-----|-----------------|
| `expo-calendar` | Listar calendarios, exportar, actualizar, eliminar e importar eventos. | `READ_CALENDAR`, `WRITE_CALENDAR` |
| `expo-location` | Posición GPS y geocodificación inversa del sistema. | `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` (solo en primer plano) |
| `expo-notifications` | Recordatorios locales (opcional, brief 4.10). | `POST_NOTIFICATIONS` |

Permisos declarados en `app.config.ts` y pedidos solo al usar la función.

### 3.7 Build

- El proyecto vive en una **ruta corta** (`C:\dev\...`) para no superar el límite de 260 caracteres de rutas de Windows durante la compilación nativa.
- Con `react-native-gesture-handler` 3.x la ruta corta no basta en Windows: hace falta `LongPathsEnabled=1` en el registro y ninja ≥ 1.12 en `Sdk\cmake\3.22.1\bin` (expo/expo#36274).
- **Desarrollo**: `npx expo prebuild` genera `android/`; `npx expo run:android` compila e instala el development build local.
- **APK para E2E y entrega**: `cd android && gradlew assembleRelease`. El APK queda en `android/app/build/outputs/apk/release/`.
- `android/` va en `.gitignore`: se regenera con `npx expo prebuild`.
- **`.env` debe existir al compilar**: las variables `EXPO_PUBLIC_` se incrustan en el bundle durante el build. Si falta alguna, la app muestra un error claro al iniciar en lugar de fallar en silencio.
- Alternativa no usada: EAS Build (compilación en la nube de Expo).

## 4. Estructura del proyecto

```
app/                      # Rutas (Expo Router)
  (auth)/login.tsx
  (auth)/register.tsx
  (app)/_layout.tsx       # Guarda de sesión
  (app)/index.tsx         # Calendario
  (app)/events/new.tsx
  (app)/events/[id].tsx   # Detalle
  (app)/events/[id]/edit.tsx
  (app)/import.tsx
components/
  ui/                     # Solo envoltorios propios sobre Paper, si hacen falta
  events/  weather/
theme/                    # Temas MD3 claro/oscuro con roles de color propios
domain/                   # Tipos y reglas puras (2_DOMAIN.md)
services/                 # supabase, openMeteo, deviceCalendar, reminders, storage
hooks/
lib/                      # supabase client, queryClient
types/                    # database.ts generado
supabase/migrations/      # SQL
__tests__/                # Jest (unitarias y componentes)
  security/rls.test.ts    # Suite de RLS (script test:rls)
e2e/                      # Paquete Appium + WebdriverIO con su propio package.json
android/                  # Generado por expo prebuild; en .gitignore
```

## 5. Convenciones

- Código, identificadores, nombres de archivo y commits en **inglés** con Conventional Commits; solo el cuerpo de PR y merge commit en español (ver `AGENTS.md` §10). Textos de la UI en **español**.
- Componentes en `PascalCase.tsx`; hooks `useX.ts`; resto `camelCase.ts`.
- Columnas `snake_case` en la base de datos, mapeadas a `camelCase` en `services/`.
- Sin `any`; tipos del dominio en `domain/`.
- La UI nunca llama a Supabase, Open-Meteo ni APIs nativas directamente: siempre vía `services/` y `hooks/`.
- Textos de la UI centralizados en `constants/strings.ts`.
- Todo elemento interactivo tiene `testID` y `accessibilityLabel` (en campos editables, `hint`; ver `4_DESIGN.md` §9).
- Secretos solo en `.env` / `.env.test`; nunca la `service_role` key en la app.
- Comentarios en español que explican el porqué (no el qué), JSDoc en todo lo exportado y referencia a `2_DOMAIN.md` en las reglas de negocio; detalle en `AGENTS.md` §5.

## 6. Pruebas

### 6.1 Jest (unitarias y de componentes)

- `jest-expo` + `@testing-library/react-native`.
- **Dominio**: `allowedStatuses`, `resolveWeatherState` (todas las ramas de `2_DOMAIN.md` 6.4), `forecastCacheKey`, validación Zod del evento, mapeo WMO → `WeatherCondition`, cálculo de `fireAt`.
- **Servicios**: cliente Open-Meteo con `fetch` simulado (éxito, timeout, error, hora ausente → `too_far`); caché con TTL; lógica de vínculos (duplicados, recurrentes, día completo, evento borrado fuera de la app, sin calendarios con escritura) con `expo-calendar` simulado.
- **Componentes**: formulario de evento (errores por campo), `WeatherSection` en cada estado, etiquetas de accesibilidad presentes.

### 6.2 Appium (E2E en emulador Android)

- **Appium 3.x** con driver **UiAutomator2** y **WebdriverIO 9**, sobre el APK release.
- Paquete separado `e2e/` con su propio `package.json`:
  - `APPIUM_HOME` local dentro de `e2e/` (drivers instalados en el proyecto, no globales).
  - Specs `*.e2e.ts`.
  - Helpers: `resetApp`, permisos (`grant` / `revoke`) y comandos `adb`.
  - Hook `afterTest`: captura de pantalla y page source de cada prueba fallida.
- Selectores por `testID` (expuesto como `resource-id`) y `accessibilityLabel`.
- Flujos:
  1. Registro → login → sesión persistente al reiniciar la app.
  2. Crear, editar y eliminar evento; validaciones del formulario.
  3. Cambio de estado antes y después del inicio.
  4. Exportar evento al calendario y verificarlo; importar sin duplicados (setup del calendario abajo).
  5. Ubicación por búsqueda y visualización del clima.
  6. Permiso denegado (calendario/ubicación) con el diálogo real del sistema, sin romper la app.
- **Calendario del dispositivo (flujo 4)**:
  - Las reglas de vínculos se demuestran con Jest y `expo-calendar` simulado (§6.1); el E2E solo verifica el flujo completo.
  - Primera tarea de la fase 7: prueba de factibilidad (máx. 30 min) de crear un calendario `LOCAL` con `adb shell content insert` como adaptador de sincronización (`caller_is_syncadapter=true`). El resultado real queda en `docs/evidencia/`.
  - **Si funciona**: el setup crea ese calendario local y carga los eventos de importación (simple, recurrente, día completo) antes de abrir la app.
  - **Si no funciona**: **no se agrega código de prueba a la app**. El E2E usa una cuenta de Google creada solo para pruebas en el emulador; los eventos de importación se crean una vez a mano en esa cuenta, y la exportación se verifica contra el proveedor local con `adb shell content query`, sin depender de la sincronización con la nube. Las credenciales de esa cuenta no se versionan.
  - En ambos casos, una validación manual con la cuenta de prueba, con capturas en `docs/img/`.
- **Reglas de método**:
  - Antes de cada serie de corridas: desinstalar la app, instalar el APK y verificar el **sha256 del APK instalado** (`pm path` + `adb pull` + `sha256`) antes y después de la serie.
  - Antes de las corridas finales: **arranque en frío** del emulador (`-no-snapshot-load`).
  - Logs con **nombre único** (`fecha-hora-emulador-N`); nunca se borran logs con comodines.
  - `pm revoke` **solo en el setup, antes de abrir la app** (revocar termina el proceso). "Permiso denegado" se prueba pulsando "No permitir" en el diálogo real del sistema.

### 6.3 Base de datos y seguridad

- **Suite Jest separada** `__tests__/security/rls.test.ts` con configuración propia `jest.rls.config.js` (`testMatch` solo `__tests__/security/**`). El `jest.config.js` principal la excluye con `testPathIgnorePatterns`.
- Usa la anon key contra el proyecto Supabase. Los usuarios de prueba A y B **ya existen** (creados desde el panel de Supabase y confirmados); la suite solo inicia sesión con ellos, sin `signUp`. Credenciales en `.env.test` (no versionado). Al terminar, borra los eventos que creó.
- Verifica:
  - B no puede leer, editar ni borrar eventos de A.
  - Insertar con un `user_id` ajeno falla.
  - Los `check` rechazan datos inválidos: título vacío, término <= inicio, `status` inválido, ubicación para el clima incompleta.
- Supabase CLI solo para migraciones y generación de tipos.
- Advisors de seguridad de Supabase sin alertas.
- `npm audit --omit=dev` sin vulnerabilidades altas ni críticas; las de dependencias de desarrollo se documentan sin bloquear.

## 7. Scripts (`package.json`)

| Script | Acción |
|--------|--------|
| `start` | `expo start --dev-client` |
| `prebuild` | `expo prebuild` |
| `android` | `expo run:android` |
| `apk` | `cd android && gradlew assembleRelease` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint .` |
| `format` | `prettier --check .` |
| `test` | `jest` (la suite de seguridad queda excluida por `jest.config.js`) |
| `test:rls` | `jest -c jest.rls.config.js` |
| `db:types` | `supabase gen types typescript --linked > types/database.ts` |

Las pruebas E2E se ejecutan desde `e2e/` con sus propios scripts.

## 8. Definición de terminado

Una funcionalidad está terminada cuando:

1. Cumple su criterio de aceptación de `1_BRIEF.md` y las reglas de `2_DOMAIN.md`.
2. `typecheck`, `lint` y `test` pasan sin errores; si toca la base de datos, también `test:rls`.
3. Tiene pruebas Jest de su lógica y, si es un flujo principal, su prueba Appium.
4. Funciona en el development build sobre emulador Android y maneja carga, error y sin conexión.
5. Es usable con TalkBack y usa los componentes y el tema MD3 de React Native Paper (48 dp, roles de color).
6. Los cambios de base de datos están en una migración versionada con RLS.
