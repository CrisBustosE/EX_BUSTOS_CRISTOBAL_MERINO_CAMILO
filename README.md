# Asisto

**Asisto: gestión de eventos y asistencia**

|             |                                                 |
| ----------- | ----------------------------------------------- |
| Asignatura  | Desarrollo de Aplicaciones Móviles              |
| Sección     | 51                                              |
| Profesor    | Boris Belmar Muñoz                              |
| Integrantes | Cristóbal Bustos Espinace y Camilo Meriño Araya |

App Android para gestionar eventos personales, registrar la asistencia, ver el clima de cada evento y sincronizarlo con el calendario del dispositivo; construida con React Native, Expo y Supabase.

## Informe

### 1. Conceptos fundamentales del framework

Asisto usa React Native con Expo (SDK 58, React Native 0.88 y React 19.3), un marco organizado en capas:

```mermaid
flowchart TB
  TS["Código TypeScript: app/, components/, theme/"] --> R["React: componentes, props, estado, hooks"]
  R --> RN["React Native: Fabric y TurboModules sobre JSI, motor Hermes"]
  RN --> A["Android nativo: vistas y APIs del sistema"]
  ER["Expo Router: rutas desde app/"] -.-> R
  EX["Expo SDK: módulos nativos, app.config.ts, prebuild"] -.-> RN
```

**React.** Biblioteca que describe la interfaz como un árbol de componentes. Un _componente_ es una función que recibe _props_ (datos de entrada de solo lectura) y devuelve _JSX_, una sintaxis parecida a XML que indica qué dibujar; `EnvError` recibe en la prop `names` las variables faltantes. El _estado_ es un dato que el componente conserva; si cambian el estado o las props, React vuelve a ejecutar el componente (_re-render_) y aplica solo las diferencias. Los _hooks_ son funciones `use…` que dan acceso a estado, contexto o efectos: en `app/_layout.tsx`, `useColorScheme()` elige `lightTheme` o `darkTheme`, y el componente se vuelve a renderizar si el sistema cambia de modo.

**React Native.** Convierte los componentes de React en vistas nativas de Android, no en HTML dentro de una WebView: los `<View>` y `<Text>` de `app/(app)/index.tsx` son vistas del sistema. Desde la versión 0.82 usa solo la _Nueva Arquitectura_, que reemplaza el antiguo puente asíncrono por tres piezas. _JSI_ (JavaScript Interface) es una API en C++ con la que JavaScript y el código nativo se llaman directamente, sin serializar datos. _Fabric_ es el renderizador que crea y actualiza las vistas nativas. Los _TurboModules_ son módulos nativos con interfaz tipada que JavaScript invoca mediante JSI. El código lo ejecuta _Hermes_, el motor JavaScript por defecto, que en las compilaciones release lo precompila a bytecode.

**Expo.** Herramientas y librerías sobre React Native. Su _SDK_ es una colección de módulos nativos listos para usar, como `expo-status-bar` en `app/_layout.tsx`. La configuración nativa se declara en `app.config.ts` (paquete `com.asisto.app`, íconos, plugins) y `npx expo prebuild` genera con ella la carpeta `android/`. Esto se llama _Continuous Native Generation_ (CNG): `android/` no se versiona, se regenera. La app se prueba en un _development build_, una compilación de depuración propia que admite cualquier módulo nativo, a diferencia de Expo Go, limitado a un conjunto fijo; por eso `npm start` usa `--dev-client`.

**Expo Router.** Enrutador basado en archivos: cada archivo de `app/` es una pantalla y su ruta sale de su ubicación. Un _layout_ (`_layout.tsx`) envuelve las pantallas de su carpeta y define su navegador; los tres layouts del proyecto usan `<Stack>`. Una carpeta entre paréntesis es un _grupo_: organiza rutas sin agregar un segmento a la URL. Asisto separa `(auth)`, para login y registro, de `(app)`, para las pantallas con sesión iniciada; así, `app/(app)/index.tsx` es la ruta `/`.

**Cómo se combinan.** El layout raíz envuelve la app en _providers_, componentes que comparten un valor con todo el árbol mediante el contexto de React. `QueryClientProvider` entrega la caché de TanStack Query, y `PaperProvider`, el tema Material Design 3 de `theme/index.ts`, que las pantallas leen con `useAppTheme()`.

### 2. Patrones de diseño

Asisto organiza el código en capas: pantallas (`app/`), componentes (`components/`), hooks (`hooks/`), servicios (`services/`) y dominio (`domain/`). Cada capa usa uno o más patrones propios de React y React Native. Cada uno se muestra con un ejemplo del repositorio.

**Componentes y composición.** La interfaz se arma juntando componentes pequeños que reciben datos por _props_, en lugar de escribir pantallas monolíticas. `DayEventList` dibuja un `EventCard` por evento, y cada tarjeta incluye un `StatusChip`, que también usa el detalle del evento:

```tsx
// components/events/DayEventList.tsx
<EventCard event={item} onPress={() => router.push(`/events/${item.id}`)} />

// components/events/EventCard.tsx
<StatusChip status={event.status} />
```

**Provider / Context.** Un _provider_ comparte un valor con todo el árbol sin pasarlo pantalla por pantalla. `AuthProvider` publica la sesión de Supabase, y cualquier componente la lee con `useAuth()`. El layout raíz anida los providers de la caché, del tema y de la sesión:

```tsx
// components/AuthProvider.tsx
const AuthContext = createContext<AuthState>({ session: null, loading: true });
export function useAuth(): AuthState {
  return useContext(AuthContext);
}

// app/_layout.tsx
<QueryClientProvider client={queryClient}>
  <PaperProvider theme={theme}>
    <AuthProvider>…</AuthProvider>
```

**Guarda de ruta.** El layout del grupo `(app)` decide si las pantallas privadas se pueden mostrar. Sin sesión, redirige al login, así que ninguna pantalla privada necesita revisar la sesión por su cuenta:

```tsx
// app/(app)/_layout.tsx
if (loading) return null;
if (!session) return <Redirect href="/login" />;
```

**Hooks personalizados.** Un hook propio encapsula estado, efectos y caché, y la pantalla solo consume el resultado. `useCreateEvent` envuelve la mutación de TanStack Query e invalida la caché para que el calendario se actualice solo. `useForecast` calcula el estado del clima, y `WeatherSection` se limita a mostrarlo:

```ts
// hooks/useEvents.ts
export function useCreateEvent() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => createEvent(input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['events'] }),
  });
}
```

**Repositorio (capa de servicios).** Todo acceso a datos externos pasa por `services/`: Supabase (`events.ts`, `auth.ts`), Open-Meteo (`openMeteo.ts`), la caché local (`forecastCache.ts`) y el GPS (`deviceLocation.ts`). Las pantallas no conocen las URLs ni las tablas, y cambiar la fuente de datos no toca la interfaz:

```ts
// services/events.ts
export async function createEvent(input: EventInput): Promise<void> {
  await ensureOnline();
  const { error } = await supabase.from('events').insert(eventToWrite(input));
  throwIfFailed(error);
}
```

**Adaptador.** La base de datos usa columnas en _snake_case_ y la app usa objetos en _camelCase_. `eventFromRow` y `eventToWrite` (`domain/eventMapping.ts`) traducen entre los dos formatos, de modo que el resto del código solo trabaja con el tipo `Event`.

**Funciones puras de dominio.** Las reglas del negocio viven en `domain/`, sin React ni red: reciben datos y devuelven un resultado. Por eso se prueban con Jest sin montar pantallas. Por ejemplo, qué estados de asistencia se pueden elegir según la hora:

```ts
// domain/eventStatus.ts
export function allowedStatuses(event: Pick<Event, 'startsAt'>, now: Date): readonly EventStatus[] {
  return hasStarted(event, now) ? FROM_START : BEFORE_START;
}
```

**Observer.** Un objeto avisa de sus cambios a quienes están suscritos. La app se suscribe a los cambios de sesión de Supabase (`onAuthStateChange`) y a los de conexión de NetInfo. Con estos últimos, TanStack Query reintenta las consultas cuando vuelve la red, y cada componente que usa una consulta se vuelve a dibujar cuando cambian sus datos:

```ts
// lib/queryClient.ts
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) =>
    setOnline(state.isConnected !== false && state.isInternetReachable !== false),
  ),
);
```

### 3. Comparación con otros frameworks

Se comparan cuatro opciones para una app Android que usa periféricos y consume APIs. La comparación pone el foco en Ionic, la alternativa más cercana para un equipo que ya trabaja con TypeScript y tecnologías web.

| Criterio                     | React Native + Expo                                | Ionic + Capacitor                                               | Flutter                                                                      | Kotlin nativo                                            |
| ---------------------------- | -------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| Cómo dibuja la UI            | Vistas nativas de Android (Fabric)                 | HTML y CSS dentro de una WebView                                | Motor propio que pinta cada píxel (Impeller, por defecto en Android API 29+) | Vistas nativas (Views o Jetpack Compose)                 |
| Lenguaje                     | TypeScript                                         | TypeScript, HTML y CSS (con Angular, React o Vue)               | Dart                                                                         | Kotlin                                                   |
| Capa entre código y pantalla | JavaScript en Hermes que llama a lo nativo vía JSI | JavaScript en la WebView; lo nativo, vía el puente de Capacitor | Dart compilado a código nativo, con su propio motor de dibujo                | Ninguna                                                  |
| UI Material                  | React Native Paper (MD3)                           | Componentes de Ionic en modo `md`                               | Widgets Material de Flutter                                                  | Jetpack Compose Material 3                               |
| Acceso a periféricos         | Módulos de Expo                                    | Plugins de Capacitor                                            | Plugins (paquetes de pub.dev)                                                | Directo                                                  |
| Plataformas                  | Android, iOS y web                                 | Android, iOS y web                                              | Android, iOS, web y escritorio                                               | Android (Kotlin Multiplatform comparte código con otras) |
| Curva para el equipo         | Baja (React y TypeScript)                          | Baja (web)                                                      | Media (Dart)                                                                 | Alta                                                     |

**React Native + Expo**

- Fortalezas: vistas nativas de Android escritas en React y TypeScript, que el equipo ya conoce; Expo genera el proyecto Android desde `app.config.ts` y `npx expo install` elige versiones compatibles con el SDK; comparte npm y las herramientas de prueba de JavaScript (Jest, React Native Testing Library).
- Debilidades: las librerías nativas de terceros pueden tardar en ser compatibles con una versión nueva; los módulos nativos obligan a compilar un development build con Gradle; un error puede estar en JavaScript o en código nativo, lo que complica la depuración.

**Ionic + Capacitor**

- Fortalezas: se programa con tecnologías web y con Angular, React o Vue, y el mismo código puede publicarse como web o PWA; en Android, los componentes aplican estilos de Material Design (modo `md`) sin configuración; Capacitor expone APIs nativas (cámara, geolocalización, archivos) con una API JavaScript común.
- Debilidades: la interfaz es HTML en una WebView, así que los componentes imitan Material Design sin ser vistas de Android y su fluidez depende de la WebView del dispositivo; si falta un plugin para una función nativa, hay que escribirlo en Java o Kotlin.

**Flutter**

- Fortalezas: la interfaz se ve igual en todos los dispositivos porque el motor dibuja cada píxel; trae un catálogo completo de widgets Material; la recarga en caliente (_hot reload_) agiliza el trabajo en la UI.
- Debilidades: Dart es un lenguaje nuevo para el equipo y su ecosistema está separado de npm; los widgets reproducen el aspecto de Android en lugar de usar sus vistas, así que los cambios visuales del sistema llegan cuando Flutter los implementa.

**Kotlin nativo**

- Fortalezas: acceso directo a todas las APIs de Android, sin plugins; herramientas oficiales de Google, como Android Studio y Jetpack Compose con Material 3 y color dinámico desde Android 12.
- Debilidades: el código solo sirve para Android, salvo que se adopte Kotlin Multiplatform (y Compose Multiplatform para la UI); el equipo tendría que aprender Kotlin y el modelo de Android, la curva más alta.

Frente a Ionic, el equipo eligió React Native con Expo porque Asisto se basa en listas, formularios y un calendario, y React Native los dibuja con vistas nativas de Android en lugar de HTML en una WebView. Ambos marcos usan TypeScript, así que la elección no exige aprender un lenguaje nuevo. Expo aporta módulos de calendario y ubicación mantenidos junto a su SDK, y React Native Paper ofrece componentes Material Design 3 con un tema propio. El costo asumido es compilar un development build en lugar de usar Expo Go.

### 4. Periféricos, APIs y optimización

#### 4.1 Periféricos del dispositivo

**GPS (`expo-location`).** En el formulario del evento, "Usar mi ubicación actual" toma la posición del dispositivo para mostrar el clima del evento (`components/weather/WeatherLocationField.tsx`). El permiso se pide solo al tocar el botón y después de un `Dialog` que explica para qué se usa. Si se niega, un `Snackbar` ofrece abrir Ajustes, y la ubicación se puede elegir igual con la búsqueda de comunas. `services/deviceLocation.ts` se encarga de lo siguiente:

- comprueba que la ubicación del sistema esté activa antes de pedir la posición;
- pide precisión `Balanced`, suficiente para el clima de una comuna y con menor consumo de batería que la máxima;
- deja de esperar a los 15 s;
- traduce las coordenadas a un nombre legible con la geocodificación inversa del sistema; si esta falla, por ejemplo sin conexión, el nombre son las coordenadas.

La posición se lee una sola vez, sin seguimiento continuo, y solo con permiso de primer plano (`ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`).

**Calendario (`expo-calendar`).** Permite exportar un evento de Asisto al calendario del dispositivo e importar eventos del calendario como eventos de Asisto. `services/deviceCalendar.ts` es el único módulo que usa la librería (patrón Adaptador, con su API `legacy`); la interfaz lo usa a través de `components/events/DeviceCalendarSection.tsx` (exportar, en el detalle del evento) y `app/(app)/import.tsx` (importar).

- **Permiso:** `READ_CALENDAR` y `WRITE_CALENDAR`, declarados en `app.config.ts` y pedidos en tiempo de ejecución, siempre después de un `Dialog` que explica para qué se usan: al tocar "Añadir a mi calendario" y, en Importar, al abrir la pantalla. Los estados son `undetermined`, `denied` y `blocked`. Al exportar, si se rechaza, un `Snackbar` ofrece Ajustes y, si el sistema ya no pregunta (`blocked`), avisa sin abrir diálogos. En Importar, sin permiso se muestra el mensaje "Sin acceso a tu calendario" con un botón a Ajustes y los selectores de fecha quedan deshabilitados.
- **Exportar:** solo a calendarios que admiten escritura (`allowsModifications`); con uno solo se exporta directamente, con varios se elige en una lista y, si no hay ninguno, se avisa. Un evento de día completo se guarda como `allDay` a medianoche UTC, que es lo que exige el proveedor de Android. Si el evento pasa a `cancelled`, el título del evento exportado lleva el prefijo "Cancelado: ".
- **Importar:** lista los eventos de todos los calendarios entre dos fechas (por defecto, de hoy a 30 días), agrupados por día y con casilla. Cada repetición de un evento recurrente es un evento independiente. Las filas que ya tienen vínculo quedan deshabilitadas con la etiqueta "Ya importado" o "Ya está en tu calendario" (si la app lo exportó). Los eventos importados quedan en estado `pending` y se crean todos juntos: si falla, no queda ningún vínculo sin evento.
- **Vínculos (`CalendarLink`):** se guardan por usuario en AsyncStorage (`calendarLinks:{userId}`) y evitan duplicados. La sincronización va en un solo sentido, app → dispositivo, y solo para los exportados (`services/calendarSync.ts`): editar o cambiar el estado actualiza el evento del dispositivo, y eliminar lo borra. Los importados nunca modifican ni borran el evento original: al eliminar solo se quita el vínculo. Se ejecuta después de guardar en Supabase, por lo que un fallo del calendario no deshace el cambio, solo se agrega un aviso. Si el evento exportado ya no existe en el dispositivo, se quita el vínculo y se avisa; si el calendario no responde, el vínculo se conserva, salvo al eliminar el evento, donde siempre se quita (docs/2_DOMAIN.md §6.2).

#### 4.2 Servicios web y APIs

| Servicio                       | Uso en Asisto                                                                     | Código                                           |
| ------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| Supabase Auth                  | Registro, inicio de sesión y sesión persistente                                   | `lib/supabase.ts`, `components/AuthProvider.tsx` |
| Supabase Database (PostgreSQL) | Crear, leer, editar y eliminar eventos; RLS limita cada fila a su dueño           | `services/events.ts`, `supabase/migrations/`     |
| Open-Meteo Forecast            | Pronóstico de la hora del evento: condición, temperatura y probabilidad de lluvia | `services/openMeteo.ts`                          |
| Open-Meteo Geocoding           | Búsqueda de comunas o ciudades, con resultados en español                         | `services/openMeteo.ts`                          |

Las pantallas no llaman a las APIs directamente: usan hooks (`hooks/`), que llaman a la capa de servicios, y las respuestas se convierten a tipos del dominio antes de llegar a la interfaz (`domain/eventMapping.ts` para Supabase, `fetchForecast` para Open-Meteo). `OpenMeteoError` distingue tiempo agotado, falta de red, error HTTP y respuesta inválida. La tarjeta del clima muestra un estado para cada caso: cargando, pronóstico, sin conexión (con el último pronóstico guardado, si existe), error con "Reintentar", fecha fuera del alcance del pronóstico, evento ya iniciado y evento sin ubicación.

#### 4.3 Optimización de la comunicación con las APIs

| Práctica                    | Implementación                                                                                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Caché en memoria            | TanStack Query con `staleTime` por consulta: 1 min para los eventos, 1 h para el pronóstico y 5 min para las búsquedas. Mientras el dato está vigente, volver a una pantalla no repite la petición.                                              |
| Caché persistente           | `services/forecastCache.ts` guarda en AsyncStorage cada pronóstico por coordenadas (redondeadas a 2 decimales) y hora. Vale 1 h, sobrevive al cierre de la app y se muestra sin conexión; al abrir la app se borran los de horas que ya pasaron. |
| Petición solo si hace falta | `useForecast` llama a Open-Meteo solo cuando el estado del clima sería "cargando": nunca sin ubicación, con el evento iniciado, fuera de la ventana del pronóstico, sin conexión o con caché vigente.                                            |
| Respuesta acotada           | Una sola petición trae 8 días de datos por hora con solo las tres variables que se muestran. En Supabase, la lista pide solo sus columnas y los eventos del mes visible, filtrados sobre el índice `(user_id, starts_at)`.                       |
| Tiempo máximo y cancelación | 10 s por petición a Open-Meteo; si se sale de la pantalla, la señal de TanStack Query cancela la petición en curso.                                                                                                                              |
| Reintentos                  | Clima y búsqueda: reintento manual con "Reintentar". Supabase: un reintento automático tras 1 s, salvo que el dispositivo no tenga red.                                                                                                          |
| Estado de la conexión       | NetInfo informa a TanStack Query (`onlineManager`); sin red no se intenta la petición y, al volver, las consultas con error se repiten solas.                                                                                                    |
| Debounce                    | La búsqueda de comunas espera 400 ms sin escribir y al menos 2 caracteres antes de consultar.                                                                                                                                                    |
| Actualización optimista     | El cambio de estado de asistencia se ve al instante y se revierte si Supabase lo rechaza.                                                                                                                                                        |
