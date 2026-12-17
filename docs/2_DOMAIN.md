# Modelo de dominio

Definiciones de dominio de la aplicación de gestión de eventos descrita en `1_BRIEF.md`. El documento está en español, pero todos los **nombres de dominio, identificadores de código, objetos de base de datos y claves de almacenamiento están en inglés**. Solo el texto visible para el usuario (etiquetas, mensajes) está en español; la correspondencia se indica en el [Glosario](#1-glosario).

## 1. Glosario

| Término | Definición | Etiqueta en la UI |
|---------|------------|-------------------|
| `User` | Persona autenticada (Supabase Auth, email y contraseña). Dueña de sus eventos. | Usuario |
| `Event` | Actividad personal con hora de inicio y término, perteneciente a un usuario. | Evento |
| `EventStatus` | Estado de asistencia de un evento. | Estado |
| `Place` | Texto libre que describe dónde ocurre el evento. Solo se muestra. | Lugar |
| `WeatherLocation` | Coordenadas con nombre usadas para consultar el pronóstico. | Ubicación para el clima |
| `Forecast` | Clima en la ubicación del evento a su hora de inicio. | Pronóstico |
| `WeatherState` | Lo que muestra la sección de clima del detalle del evento. | — |
| `DeviceCalendar` | Calendario del dispositivo Android (Google, Outlook, local…). | Calendario del dispositivo |
| `CalendarLink` | Vínculo, guardado en el dispositivo, entre un `Event` y un evento del calendario del dispositivo. | — |
| `Reminder` | Notificación local opcional antes de un evento (brief 4.10). | Recordatorio |
| `GeocodingResult` | Comuna o ciudad devuelta por la Geocoding API de Open-Meteo. | Resultado de búsqueda |

## 2. Visión general

El dominio se separa según **dónde viven los datos**:

- **Remoto (Supabase)**: datos del usuario que deben ser iguales en cualquier dispositivo → `Event`.
- **Local del dispositivo (almacenamiento local persistente, separado por id de usuario)**: datos que solo tienen sentido en un dispositivo → `CalendarLink`, `ReminderSchedule`, `ForecastCacheEntry`.
- **Transitorio (solo en memoria)**: `WeatherState`, `GeocodingResult` y `DeviceCalendarEvent` durante la importación.

```mermaid
classDiagram
  direction LR

  class User {
    +UUID id
    +string email
  }

  class Event {
    +UUID id
    +UUID userId
    +string title
    +string? description
    +Instant startsAt
    +Instant endsAt
    +string? place
    +WeatherLocation? weatherLocation
    +EventStatus status
    +ReminderOffset? reminderOffset
    +Instant createdAt
  }

  class WeatherLocation {
    <<value object>>
    +string name
    +number latitude
    +number longitude
  }

  class EventStatus {
    <<enumeration>>
    pending
    going
    attended
    missed
    cancelled
  }

  class ReminderOffset {
    <<enumeration>>
    minutes15
    minutes60
    minutes1440
  }

  class CalendarLink {
    <<device-local>>
    +UUID eventId
    +string deviceEventId
    +string calendarId
    +LinkOrigin origin
    +Instant linkedAt
  }

  class LinkOrigin {
    <<enumeration>>
    exported
    imported
  }

  class ReminderSchedule {
    <<device-local>>
    +UUID eventId
    +string notificationId
    +Instant fireAt
  }

  class Forecast {
    <<value object>>
    +WeatherCondition condition
    +number temperatureC
    +number precipitationProbability
    +Instant forecastHour
    +Instant fetchedAt
  }

  class ForecastCacheEntry {
    <<device-local>>
    +string key
    +Forecast forecast
  }

  User "1" --> "0..*" Event : posee
  Event *-- "0..1" WeatherLocation
  Event --> EventStatus
  Event --> "0..1" ReminderOffset
  Event "1" <-- "0..1" CalendarLink : vincula
  CalendarLink --> LinkOrigin
  Event "1" <-- "0..1" ReminderSchedule : programa
  ForecastCacheEntry *-- Forecast
  Forecast ..> WeatherLocation : consultado para
```

## 3. Entidades

### 3.1 `User`

Lo provee Supabase Auth (`auth.users`). La app solo lee `id` y `email`. No hay tabla de perfiles (fuera de alcance).

### 3.2 `Event` (raíz de agregado)

| Campo | Tipo | Obligatorio | Reglas |
|-------|------|-------------|--------|
| `id` | UUID | sí | Generado por la base de datos. |
| `userId` | UUID | sí | Dueño. Siempre el usuario autenticado; nunca viene del formulario. |
| `title` | string | sí | Sin espacios en los extremos, 1–100 caracteres. |
| `description` | string | no | Sin espacios en los extremos, máximo 1000 caracteres. Vacío → `null`. |
| `startsAt` | Instant (UTC) | sí | |
| `endsAt` | Instant (UTC) | sí | `endsAt > startsAt`. |
| `place` | string | no | Sin espacios en los extremos, máximo 200 caracteres. Vacío → `null`. Solo se muestra. |
| `weatherLocation` | `WeatherLocation` | no | Todo o nada (ver 4.1). |
| `status` | `EventStatus` | sí | Por defecto `pending`. |
| `reminderOffset` | `ReminderOffset` | no | Solo se usa si se implementa el punto 4.10 del brief. |
| `createdAt` | Instant (UTC) | sí | Lo asigna la base de datos. |

Los instantes se guardan en UTC y se muestran en la zona horaria local del dispositivo.

### 3.3 `CalendarLink` (local del dispositivo)

Vincula un `Event` con un evento de un `DeviceCalendar`. Los ids del calendario solo son válidos en el dispositivo que los creó, por lo que los vínculos nunca se envían a Supabase.

| Campo | Tipo | Reglas |
|-------|------|--------|
| `eventId` | UUID | Único: un vínculo por evento. |
| `deviceEventId` | string | Único: un vínculo por evento del dispositivo. En vínculos `imported` vale `"{id del proveedor}:{inicio de la repetición en ISO UTC}"` para distinguir repeticiones de eventos recurrentes (ver 6.2). |
| `calendarId` | string | Calendario del dispositivo que contiene el evento. |
| `origin` | `LinkOrigin` | `exported` (app → dispositivo) o `imported` (dispositivo → app). |
| `linkedAt` | Instant | |

### 3.4 `ReminderSchedule` (local del dispositivo, opcional)

Solo existe si se implementa el punto 4.10 del brief. Guarda el id de la notificación local programada para poder reprogramarla o anularla.

| Campo | Tipo | Reglas |
|-------|------|--------|
| `eventId` | UUID | Único. |
| `notificationId` | string | Id devuelto por el programador de notificaciones. |
| `fireAt` | Instant | `event.startsAt − reminderOffset`. |

### 3.5 `ForecastCacheEntry` (local del dispositivo)

| Campo | Tipo | Reglas |
|-------|------|--------|
| `key` | string | `"{lat}:{lon}:{forecastHour}"`, con lat/lon redondeadas a 2 decimales y `forecastHour` en ISO UTC. |
| `forecast` | `Forecast` | |

Válida mientras `now − forecast.fetchedAt < 1 hora`. Las entradas vencidas solo se muestran en el estado `offline`.

## 4. Objetos de valor

### 4.1 `WeatherLocation`

| Campo | Tipo | Reglas |
|-------|------|--------|
| `name` | string | No vacío. Ej.: `"Providencia, Región Metropolitana, Chile"`. |
| `latitude` | number | −90 a 90. |
| `longitude` | number | −180 a 180. |

Origen: GPS del dispositivo + geocodificador inverso del sistema ("Usar mi ubicación actual") o un `GeocodingResult` elegido por el usuario ("Buscar comuna o ciudad"). El origen no se guarda.

### 4.2 `Forecast`

| Campo | Tipo | Reglas |
|-------|------|--------|
| `condition` | `WeatherCondition` | Derivado del código de clima WMO de Open-Meteo. |
| `temperatureC` | number | Redondeado a entero. |
| `precipitationProbability` | number | Porcentaje entero, 0–100. |
| `forecastHour` | Instant | `startsAt` truncado a la hora. |
| `fetchedAt` | Instant | Se muestra en el estado `offline`. |

`WeatherCondition` agrupa los códigos WMO en: `clear`, `partly_cloudy`, `cloudy`, `fog`, `drizzle`, `rain`, `snow`, `showers`, `thunderstorm`, `unknown`. Cada uno tiene etiqueta en español e ícono.

### 4.3 `GeocodingResult`

`name`, `admin1` (región, opcional), `country`, `latitude`, `longitude`. Se convierte en `WeatherLocation` con `name = "{name}, {admin1}, {country}"` (se omiten las partes vacías).

## 5. Enumeraciones

### 5.1 `EventStatus`

| Valor | Etiqueta en la UI | Se puede elegir |
|-------|-------------------|-----------------|
| `pending` | Sin respuesta | Antes de `startsAt`. |
| `going` | Asistiré | Antes de `startsAt`. |
| `attended` | Asistí | Desde `startsAt`. |
| `missed` | No asistí | Desde `startsAt`. |
| `cancelled` | Cancelado | Siempre. |

`allowedStatuses(event, now)`: si `now < startsAt` → `pending`, `going`, `cancelled`; si no → `attended`, `missed`, `cancelled`. El estado actual se conserva aunque ya no esté entre los permitidos (por ejemplo, `going` en un evento iniciado); en ese caso el detalle muestra "¿Asististe?" con `attended` y `missed`.

Los eventos nuevos e importados comienzan en `pending`. Editar las fechas de un evento no cambia su estado; solo cambia qué estados se pueden elegir.

```mermaid
stateDiagram-v2
  [*] --> pending : crear / importar
  pending --> going : antes del inicio
  going --> pending : antes del inicio
  pending --> attended : desde el inicio
  pending --> missed : desde el inicio
  going --> attended : desde el inicio
  going --> missed : desde el inicio
  attended --> missed
  missed --> attended
  pending --> cancelled
  going --> cancelled
  attended --> cancelled
  missed --> cancelled
  cancelled --> pending : antes del inicio
  cancelled --> going : antes del inicio
  cancelled --> attended : desde el inicio
  cancelled --> missed : desde el inicio
```

Efectos al entrar o salir de `cancelled`:

| Transición | `CalendarLink` exportado | `ReminderSchedule` |
|------------|--------------------------|--------------------|
| → `cancelled` | El título pasa a `"Cancelado: {title}"`. | Se anula. |
| `cancelled` → otro | Se quita el prefijo. | Se reprograma si hay `reminderOffset` y `fireAt` es futuro. |

Los cambios entre estados distintos de `cancelled` no afectan al calendario ni a los recordatorios.

### 5.2 `ReminderOffset`

Minutos antes de `startsAt`: `15` (15 min), `60` (1 h), `1440` (1 día).

### 5.3 `LinkOrigin`

`exported`, `imported`.

## 6. Reglas de negocio

### 6.1 Propiedad

- Un usuario solo puede leer, crear, editar y eliminar sus propios eventos. Lo garantiza RLS en la base de datos, no solo la app.
- `userId` se toma de la sesión, nunca del formulario.

### 6.2 Vínculos con el calendario

```mermaid
flowchart TD
  A[Event sin vínculo] -->|Exportar a calendario con escritura| B[Vínculo origin = exported]
  C[Evento del calendario del dispositivo] -->|Importar| D[Nuevo Event con status pending<br/>Vínculo origin = imported]
  B -->|Editar en la app| E{¿Existe el evento en el dispositivo?}
  E -->|sí| F[Actualizar evento del dispositivo]
  E -->|no| G[Quitar vínculo y avisar al usuario<br/>Event sin cambios]
  B -->|Eliminar en la app| H[Eliminar evento del dispositivo y vínculo]
  D -->|Eliminar en la app| I[Quitar solo el vínculo<br/>Se conserva el evento del dispositivo]
```

- **Exportar** solo a calendarios que admiten escritura. No disponible si el evento ya tiene vínculo (UI: "Ya está en tu calendario").
- **Importar** omite eventos del dispositivo que ya tienen vínculo (UI: "Ya importado"). Los eventos importados quedan con `status = pending`; se copian título, descripción, ubicación en texto (como `place`), inicio y término. Los eventos de día completo pasan a 00:00 local hasta las 00:00 del día siguiente.
- **La propagación es en un solo sentido (app → dispositivo) y solo para vínculos `exported`**: editar actualiza el evento del dispositivo, eliminar lo borra y `cancelled` agrega el prefijo al título.
- **Los vínculos `imported` solo evitan duplicados**: la app nunca edita ni borra el evento original del calendario del usuario.
- Si al propagar el evento exportado ya no existe en el dispositivo, se quita el vínculo, se avisa al usuario y el `Event` no cambia.
- Los vínculos se guardan por usuario en el dispositivo; tras reinstalar o en otro dispositivo, los eventos no tienen vínculo y pueden exportarse de nuevo.
- **Eventos recurrentes**: cada repetición se importa como un `Event` independiente. Como las repeticiones pueden compartir id en el proveedor de calendario de Android, el `deviceEventId` del vínculo `imported` es `"{id del proveedor}:{inicio de la repetición en ISO UTC}"`.
- **Limitación conocida**: los vínculos son locales, por lo que importar el mismo evento en dos dispositivos crea dos `Event` en Supabase. Mejora futura posible: guardar una huella normalizada (título, inicio y término) con restricción única por usuario.

### 6.3 Recordatorios (opcional, brief 4.10)

- `fireAt = startsAt − reminderOffset`. Solo se programa si `fireAt` es futuro y `status ≠ cancelled`.
- Editar → anular y reprogramar. Eliminar o pasar a `cancelled` → anular.
- Al cerrar sesión se anulan todos los recordatorios programados de ese usuario en el dispositivo; al iniciar sesión se reprograman los de sus eventos futuros con `reminderOffset` y `status ≠ cancelled`.

### 6.4 Estado del clima

`WeatherState` se calcula cada vez que se abre el detalle del evento. Las comprobaciones siguen este orden:

```mermaid
flowchart TD
  S([Abrir detalle del evento]) --> L{¿Tiene weatherLocation?}
  L -->|no| NL[no_location]
  L -->|sí| P{¿startsAt <= now?}
  P -->|sí| ST[started]
  P -->|no| F{¿startsAt > now + 7 días?}
  F -->|sí| TF[too_far]
  F -->|no| C{¿Caché vigente?}
  C -->|sí| OK[success]
  C -->|no| N{¿Hay conexión?}
  N -->|no| OFF[offline<br/>muestra caché vencida si existe]
  N -->|sí| LD[loading]
  LD -->|respuesta| OK
  LD -->|error o timeout de 10 s| ER[error<br/>reintentar]
  ER -->|reintentar| LD
```

| Estado | UI | Llama a la API |
|--------|----|----------------|
| `no_location` | Invita a añadir una ubicación. | no |
| `started` | "En curso o pasado": no hay pronóstico disponible. | no |
| `too_far` | "El clima es incierto a más de una semana. Vuelve a consultar cuando falten 7 días o menos para el evento." | no |
| `loading` | Indicador de carga. | sí |
| `success` | Pronóstico + "Datos del clima: Open-Meteo (CC BY 4.0)". | — |
| `offline` | Mensaje de sin conexión; último pronóstico en caché con su `fetchedAt`, si existe. | no |
| `error` | Mensaje de error + reintentar. | — |

**Consulta a la Forecast API**: se pide `timezone=GMT` y 8 días de pronóstico (un día más que la ventana de 7 días, para cubrir eventos cercanos al límite en cualquier zona horaria); se usa el valor horario que coincide con `forecastHour`. Si esa hora no viene en la respuesta, el estado es `too_far`, no `error`.

Un fallo del clima nunca impide ver ni gestionar el evento.

## 7. Persistencia

### 7.1 Supabase (remoto)

```mermaid
erDiagram
  AUTH_USERS ||--o{ EVENTS : posee

  AUTH_USERS {
    uuid id PK
    text email
  }

  EVENTS {
    uuid id PK
    uuid user_id FK
    text title
    text description
    timestamptz starts_at
    timestamptz ends_at
    text place
    text weather_location_name
    float8 weather_latitude
    float8 weather_longitude
    text status
    smallint reminder_offset_minutes
    timestamptz created_at
  }
```

Tabla `public.events`, restricciones y acceso:

| Elemento | Definición |
|----------|------------|
| `id` | `uuid primary key default gen_random_uuid()` |
| `user_id` | `uuid not null default auth.uid() references auth.users (id) on delete cascade` |
| `title` | `text not null`, `check (char_length(btrim(title)) between 1 and 100)` |
| `description` | `text`, `check (char_length(description) <= 1000)` |
| `starts_at`, `ends_at` | `timestamptz not null`, `check (ends_at > starts_at)` |
| ubicación para el clima | `check`: las tres columnas nulas o las tres no nulas; latitud −90..90; longitud −180..180 |
| `place` | `text`, `check (char_length(place) <= 200)` |
| `status` | `text not null default 'pending'`, `check (status in ('pending','going','attended','missed','cancelled'))` |
| `reminder_offset_minutes` | `smallint`, `check (reminder_offset_minutes in (15, 60, 1440))` |
| `created_at` | `timestamptz not null default now()` |
| Índice | `(user_id, starts_at)`: cubre el filtro de RLS y las consultas por rango del mes. |
| RLS | Activado. Políticas `select`, `insert`, `update` y `delete` para el rol `authenticated` con `(select auth.uid()) = user_id` (`using` y `with check`). |

Las columnas en `snake_case` se mapean a campos `camelCase` en la app.

### 7.2 Almacenamiento local del dispositivo

Todas las claves con datos del usuario van separadas por id de usuario, para que dos cuentas en el mismo dispositivo nunca compartan datos.

| Clave | Valor |
|-------|-------|
| `calendarLinks:{userId}` | `CalendarLink[]` |
| `reminders:{userId}` | `ReminderSchedule[]` (solo si se implementa 4.10) |
| `forecastCache` | `Record<key, Forecast>`; no va por usuario porque los pronósticos son datos públicos. |

```mermaid
erDiagram
  EVENTS ||--o| CALENDAR_LINK : "vinculado por eventId"
  EVENTS ||--o| REMINDER_SCHEDULE : "programado por eventId"

  CALENDAR_LINK {
    uuid eventId
    string deviceEventId
    string calendarId
    string origin
    string linkedAt
  }

  REMINDER_SCHEDULE {
    uuid eventId
    string notificationId
    string fireAt
  }

  FORECAST_CACHE_ENTRY {
    string key
    json forecast
  }
```

Ciclo de vida de los datos locales:

- Al eliminar un evento también se eliminan su `CalendarLink` y su `ReminderSchedule`.
- Cerrar sesión conserva `calendarLinks:{userId}` para el próximo inicio de sesión con la misma cuenta. Los recordatorios se anulan y se vacía `reminders:{userId}`; al iniciar sesión se reprograman (ver 6.3).
- Al abrir la app se eliminan de `forecastCache` las entradas cuya `forecastHour` ya pasó.

## 8. Servicios externos

| Servicio | Uso | Objeto de dominio |
|----------|-----|-------------------|
| Supabase Auth | Registro, inicio y cierre de sesión, sesión persistente | `User` |
| Supabase REST | CRUD de eventos | `Event` |
| Open-Meteo Forecast API | Pronóstico horario en `forecastHour` | `Forecast` |
| Open-Meteo Geocoding API | Búsqueda de comuna o ciudad | `GeocodingResult` |
| Geocodificador del sistema Android | Nombre de la posición GPS actual | `WeatherLocation.name` |
| Proveedor de calendario de Android | Listar calendarios, exportar, importar | `DeviceCalendar`, `CalendarLink` |
| Notificaciones locales de Android | Recordatorios (opcional) | `ReminderSchedule` |
