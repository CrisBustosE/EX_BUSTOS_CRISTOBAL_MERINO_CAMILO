# Brief: Aplicación móvil de gestión de eventos y actividades

## 1. Visión

Aplicación móvil para que una persona organice sus eventos y actividades personales en un calendario, registre si asistió o no, reciba recordatorios en su dispositivo, mantenga sus eventos sincronizados con el calendario nativo del teléfono y consulte el pronóstico del clima para el lugar y la hora de cada evento.

## 2. Problema que resuelve

Quien organiza muchas actividades suele tenerlas repartidas entre notas, chats y el calendario del teléfono, sin un registro de cuáles cumplió. La app centraliza los eventos personales, lleva el seguimiento de asistencia y entrega contexto útil (recordatorio y clima) antes de cada evento.

## 3. Usuario objetivo

Persona con smartphone Android que gestiona sus propias actividades: estudios, trabajo, deporte, trámites, reuniones. Los eventos son **personales**: cada usuario ve y gestiona solo los suyos; no hay invitados ni eventos compartidos.

## 4. Funcionalidades

### 4.1 Cuenta de usuario

- **Registro** con email y contraseña.
- **Inicio de sesión** con email y contraseña.
- **Cierre de sesión**.
- La sesión se mantiene al cerrar y reabrir la app.
- Mensajes de error claros ante credenciales inválidas, email ya registrado o falta de conexión.

### 4.2 Calendario y gestión de eventos (CRUD)

- **Vista de calendario** mensual que marca los días con eventos; al seleccionar un día se listan sus eventos ordenados por hora.
- **Crear evento** con los datos de la sección 5.
- **Ver detalle** de un evento.
- **Editar evento**.
- **Eliminar evento**, con confirmación previa.
- **Sin conexión**: crear, editar o eliminar muestra un mensaje y no pierde lo escrito en el formulario.

### 4.3 Estado del evento

Cada evento tiene un estado que el usuario cambia desde el detalle. Los estados disponibles dependen de si el evento ya comenzó:

| Estado        | Disponible             | Significado                                  |
|---------------|------------------------|----------------------------------------------|
| Sin respuesta | Antes del inicio       | Estado inicial de todo evento nuevo o importado. |
| Asistiré      | Antes del inicio       | El usuario planea asistir.                   |
| Asistí        | Desde el inicio        | El usuario asistió al evento.                |
| No asistí     | Desde el inicio        | El usuario no asistió al evento.             |
| Cancelado     | Siempre                | El evento no se realizará.                   |

- Un evento conserva su estado cuando comienza; si está en "Sin respuesta" o "Asistiré" y ya comenzó, el detalle pregunta "¿Asististe?" con los botones Asistí y No asistí.
- El estado se distingue visualmente en el calendario y en las listas (no solo por color: también con texto o ícono).

### 4.4 Integración con el calendario nativo del dispositivo

- **Exportar**: desde el detalle, el usuario envía un evento de la app a un calendario del dispositivo que admita escritura (si hay varios, elige uno).
- **Sin calendarios con escritura**: si el dispositivo no tiene calendarios, o todos son de solo lectura, se muestra "No hay calendarios disponibles para guardar. Añade una cuenta en Ajustes > Cuentas." con un botón "Ajustes". Es distinto del caso de permiso denegado (4.7).
- **Cambios posteriores (solo de la app hacia el calendario)**:
  - Editar el evento en la app actualiza el evento exportado.
  - Eliminar el evento en la app elimina también el evento exportado.
  - Marcar el evento como **Cancelado** antepone "Cancelado: " al título del evento exportado; volver a otro estado lo quita.
  - Los cambios hechos directamente en el calendario del dispositivo no se traen a la app.
- **Evento exportado borrado fuera de la app**: si al actualizarlo la app detecta que ya no existe, elimina el vínculo y avisa al usuario con un mensaje; el evento de la app no se modifica.
- **Importar**: el usuario elige un rango de fechas, ve los eventos del calendario del dispositivo en ese rango, selecciona cuáles importar y se añaden a la app como eventos propios con estado "Sin respuesta".
- **Eventos recurrentes**: cada repetición se importa como un evento independiente.
- Los eventos importados **no se modifican** en el calendario del dispositivo: editarlos o eliminarlos en la app no cambia el original.
- **Sin duplicados (en el mismo dispositivo)**: un evento ya exportado o importado queda vinculado; exportarlo o importarlo de nuevo no crea otra copia, y la interfaz indica "Ya está en tu calendario" o "Ya importado". Importar el mismo evento desde dos dispositivos distintos sí crea dos eventos (limitación conocida, ver `2_DOMAIN.md` 6.2).
- **Vínculo local**: los identificadores del calendario son propios de cada dispositivo, por lo que el vínculo se guarda en el almacenamiento local del dispositivo, por usuario, y no en Supabase. En otro dispositivo o tras reinstalar, el evento aparece sin vínculo y puede exportarse de nuevo.
- Cuentas como Google Calendar u Outlook quedan cubiertas en la medida en que estén configuradas en el calendario nativo del dispositivo.

### 4.5 Ubicación del evento

Un evento tiene dos datos de ubicación independientes, ambos opcionales:

- **Lugar**: texto libre (ej. "Sala 204, Edificio B"). Solo se muestra, no se usa para cálculos.
- **Ubicación para el clima**: coordenadas con nombre legible, elegidas de una de dos formas:
  - **Usar mi ubicación actual**: obtiene la posición por GPS y su nombre con el geocodificador del sistema.
  - **Buscar comuna o ciudad**: el usuario escribe un nombre, la app consulta la Geocoding API de Open-Meteo y el usuario elige un resultado de la lista.

El evento puede guardarse sin ninguna ubicación.

### 4.6 Pronóstico del clima

- En el **detalle** del evento (no en la lista ni en el calendario) se muestra el pronóstico de Open-Meteo para la ubicación del evento y su **hora de inicio**: condición, temperatura y probabilidad de lluvia.
- El pronóstico solo se consulta si la hora de inicio está dentro de los **próximos 7 días**. Más allá de ese límite la precisión disminuye, por lo que no se consulta la API y se muestra el aviso: *"El clima es incierto a más de una semana. Vuelve a consultar cuando falten 7 días o menos para el evento."*
- **Caché**: la clave es la latitud y longitud (redondeadas a 2 decimales) más la hora de inicio truncada a la hora; la respuesta es válida por 1 hora y se guarda en el almacenamiento local, por lo que sobrevive al cierre de la app.
- Las peticiones tienen **timeout** de 10 segundos.
- La interfaz contempla explícitamente estos estados:

| Estado              | Comportamiento esperado                                              |
|---------------------|----------------------------------------------------------------------|
| Cargando            | Indicador de carga en la sección de clima.                           |
| Éxito               | Se muestra el pronóstico.                                            |
| Error / timeout     | Mensaje de error y opción de reintentar.                             |
| Sin conexión        | Mensaje indicando que no hay conexión; se muestra la caché si existe, con la hora de la consulta. |
| Más de 7 días       | La hora de inicio es posterior a los próximos 7 días; se muestra el aviso de clima incierto sin consultar la API. |
| En curso o pasado   | La hora de inicio ya pasó; se informa que no hay pronóstico disponible sin consultar la API. |
| Sin ubicación       | Se invita a añadir una ubicación para ver el clima.                  |

- Bajo el pronóstico se muestra la atribución "Datos del clima: Open-Meteo (CC BY 4.0)", según su licencia.

Un fallo del clima nunca impide ver ni gestionar el evento.

### 4.7 Permisos del dispositivo

Calendario, ubicación y notificaciones se solicitan **solo al usar la función que los necesita**, explicando el motivo. Si el usuario los deniega, la función afectada se desactiva con un mensaje claro y el resto de la app sigue funcionando.

### 4.8 Plataforma y diseño

- La app está orientada a **Android**.
- La interfaz sigue los principios de **Material Design 3** de Google: componentes estándar (top app bar, FAB para crear evento, cards, diálogos, snackbars, selectores de fecha y hora), sistema de color con roles, tipografía y espaciado consistentes, y patrones de navegación propios de Android (incluido el botón/gesto Atrás).

### 4.9 Accesibilidad y usabilidad

- Todos los controles tienen etiqueta y rol accesibles para el lector de pantalla TalkBack.
- Orden de foco lógico y navegable también con teclado externo.
- Contraste de texto acorde a WCAG 2.1 nivel AA.
- Áreas táctiles de al menos 48×48 dp (Material Design) y respeto al tamaño de fuente configurado en el sistema.
- La información nunca depende solo del color.
- Formularios con validación y mensajes de error junto al campo afectado.

### 4.10 Recordatorios locales (opcional, última prioridad)

Se implementa solo si el resto del alcance está terminado y probado; si no, pasa a "Fuera de alcance".

- Al crear o editar un evento, el usuario puede activar un recordatorio con una anticipación elegida (15 min, 1 h o 1 día antes).
- El recordatorio se programa como notificación local en el dispositivo; el permiso de notificaciones se pide al activar el primer recordatorio.
- Si el evento se edita, se reprograma; si se elimina o se marca como **Cancelado**, se anula.
- Como los identificadores de notificación son propios de cada dispositivo, se guardan en el almacenamiento local, igual que el vínculo con el calendario.
- Al cerrar sesión se anulan los recordatorios del usuario en el dispositivo; al iniciar sesión se reprograman.

## 5. Datos de un evento

| Dato                          | Obligatorio | Notas                                              |
|-------------------------------|-------------|----------------------------------------------------|
| Título                        | Sí          |                                                    |
| Descripción                   | No          |                                                    |
| Fecha y hora de inicio        | Sí          |                                                    |
| Fecha y hora de término       | Sí          | Debe ser posterior al inicio.                      |
| Lugar                         | No          | Texto libre.                                       |
| Ubicación para el clima       | No          | Nombre + latitud/longitud.                         |
| Estado                        | Sí          | Por defecto "Sin respuesta".                       |
| Recordatorio                  | No          | Anticipación elegida por el usuario (solo si se implementa 4.10). |
| Vínculo con calendario nativo | No          | Se guarda en el dispositivo, no en Supabase (ver 4.4). |

Las fechas se guardan en Supabase como `timestamptz` (con zona horaria); la app las muestra en la hora local del dispositivo.

El detalle del modelo se define en `2_DOMAIN.md`.

## 6. Backend, servicios externos y licencias

- **Supabase** como backend: autenticación con email y contraseña y tabla de eventos expuesta vía su API REST.
- **Seguridad de datos**: Row Level Security en la tabla de eventos; un usuario solo puede leer y modificar filas donde `user_id = auth.uid()`.
- **Open-Meteo**: Forecast API (clima) y Geocoding API (búsqueda de comuna o ciudad). No requieren clave; se usa el plan gratuito, de uso no comercial. https://open-meteo.com/
  - Los datos están bajo licencia **CC BY 4.0**, que exige atribución: la app muestra "Datos del clima: Open-Meteo (CC BY 4.0)" bajo el pronóstico (ver 4.6).
  - La app muestra solo condición, temperatura y probabilidad de lluvia, traduce los códigos de clima a texto en español y redondea los valores.
- Sin Auth0 ni Nominatim.

El stack es libre por indicación del profesor; las tecnologías concretas de la app y su justificación se definen en `3_STACK.md`.

## 7. Fuera de alcance

- Notificaciones push y notificaciones en tiempo real.
- Sincronización en tiempo real entre dispositivos.
- Almacenamiento offline con sincronización al reconectar.
- Eventos compartidos, invitados o inscripciones de otros usuarios.
- Integración directa con las APIs de Google Calendar u Outlook (solo vía calendario nativo).
- Compartir en redes sociales.
- Perfil de usuario editable, preferencias y funcionalidades premium.
- Recomendaciones de eventos similares.
- Soporte y diseño específico para iOS.

## 8. Criterios de aceptación

1. Un usuario nuevo se registra con email y contraseña e inicia sesión; al reabrir la app sigue autenticado hasta cerrar sesión.
2. Credenciales inválidas, email duplicado o falta de conexión muestran un mensaje comprensible.
3. El usuario crea un evento con los campos obligatorios; aparece en el día correspondiente del calendario.
4. No se puede guardar un evento sin título o con término anterior o igual al inicio.
5. El usuario edita y elimina (con confirmación) un evento; el calendario refleja el cambio.
6. Crear, editar o eliminar un evento sin conexión muestra un mensaje y no pierde lo escrito en el formulario.
7. Un usuario nunca ve ni modifica eventos de otro usuario (verificado a nivel de base de datos con RLS).
8. Antes del inicio, el estado puede ser Sin respuesta, Asistiré o Cancelado; desde el inicio, Asistí, No asistí o Cancelado. Un evento iniciado en Sin respuesta o Asistiré pregunta "¿Asististe?". El estado se distingue con texto o ícono además de color.
9. Un evento exportado aparece en el calendario nativo; al editarlo o eliminarlo en la app, el cambio se refleja allí, y al marcarlo como Cancelado su título lo indica. Si fue borrado fuera de la app, se avisa y se quita el vínculo. Si no hay calendarios con escritura, se muestra el mensaje con el botón "Ajustes" en vez de exportar.
10. El usuario importa eventos seleccionados del calendario nativo; reimportar el mismo evento en el mismo dispositivo no crea duplicados, y cada repetición de un evento recurrente se importa por separado.
11. La ubicación para el clima puede fijarse con GPS o con búsqueda de comuna/ciudad; el evento puede guardarse sin ubicación.
12. El detalle muestra el pronóstico para la ubicación y hora de inicio del evento, con la atribución a Open-Meteo, y maneja los estados cargando, error con reintento, sin conexión, más de 7 días, en curso o pasado y sin ubicación.
13. Para un evento a más de 7 días se muestra el aviso de clima incierto y no se realiza ninguna petición a Open-Meteo.
14. Reabrir el detalle de un evento consultado hace menos de 1 hora usa la caché del pronóstico, incluso tras cerrar la app.
15. Al denegar un permiso, la función afectada informa el motivo y el resto de la app sigue operativa.
16. La app funciona en Android y su interfaz usa componentes y patrones de Material Design 3.
17. Las pantallas principales son utilizables con TalkBack: cada control anuncia su función.
18. (Solo si se implementa 4.10) Un recordatorio activado genera una notificación local a la hora indicada; se reprograma al editar y se anula al eliminar o cancelar.

## 9. Referencias

- Requerimientos originales: `docs/requerimientos/Examen.pdf`.
- Rúbrica de evaluación: `docs/requerimientos/Rubrica.pdf`.
- Ambos PDF se guardan solo en local y no se versionan (`docs/requerimientos/` en `.gitignore`).
