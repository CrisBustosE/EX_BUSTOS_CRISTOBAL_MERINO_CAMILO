// Textos de la UI (español). Copiados tal cual de docs/4_DESIGN.md; una sección por pantalla.

export const strings = {
  app: {
    name: 'Asisto',
    tagline: 'Tus eventos y tu asistencia, en un solo lugar',
  },

  // Error de configuración (app/_layout.tsx)
  envError: {
    title: 'Falta la configuración',
    body: 'Faltan variables de entorno: {names}. Complétalas en el archivo .env y vuelve a compilar la app.',
  },

  // Iniciar sesión y Crear cuenta (app/(auth), docs/4_DESIGN.md §7.1 y §8)
  login: {
    submit: 'Iniciar sesión',
    goToRegister: 'Crear una cuenta',
  },
  register: {
    submit: 'Crear cuenta',
    goToLogin: 'Ya tengo una cuenta',
  },
  authFields: {
    email: 'Email',
    password: 'Contraseña',
    confirmPassword: 'Confirmar contraseña',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
  },
  validation: {
    emailRequired: 'Escribe tu email.',
    emailInvalid: 'Escribe un email válido.',
    passwordRequired: 'Escribe tu contraseña.',
    passwordShort: 'La contraseña debe tener al menos 6 caracteres.',
    passwordMismatch: 'Las contraseñas no coinciden.',
  },
  authErrors: {
    invalidCredentials: 'Email o contraseña incorrectos.',
    emailTaken: 'Ese email ya tiene una cuenta. Inicia sesión.',
    offline: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
    unknown: 'No se pudo completar la acción. Inténtalo de nuevo más tarde.',
  },

  // Menú de opciones del calendario (components/AppMenu.tsx, docs/4_DESIGN.md §7.2)
  menu: {
    more: 'Más opciones',
    importCalendar: 'Importar del calendario',
    signOut: 'Cerrar sesión',
    signOutTitle: '¿Cerrar sesión?',
    cancel: 'Cancelar',
  },

  // Nombres de meses y días del calendario (components/events/MonthCalendar.tsx)
  calendarLocale: {
    monthNames: [
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre',
    ],
    monthNamesShort: [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ],
    dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    dayNamesShort: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    today: 'Hoy',
  },

  // Calendario (app/(app)/index.tsx, docs/4_DESIGN.md §7.2)
  calendar: {
    newEvent: 'Nuevo evento',
    previousMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    empty: 'No hay eventos este día.',
    emptyHint: 'Toca Nuevo evento para crear uno.',
    loadError: 'No se pudieron cargar tus eventos.',
    retry: 'Reintentar',
  },

  // Detalle del evento (app/(app)/events/[id].tsx, docs/4_DESIGN.md §7.3)
  eventDetail: {
    title: 'Evento',
    back: 'Volver',
    edit: 'Editar evento',
    delete: 'Eliminar evento',
    deleteTitle: '¿Eliminar este evento?',
    deleteBody: 'Esta acción no se puede deshacer.',
    deleteConfirm: 'Eliminar',
    cancel: 'Cancelar',
    deleted: 'Evento eliminado',
    notFound: 'No se encontró el evento. Vuelve al calendario.',
    loadError: 'No se pudo cargar el evento.',
    retry: 'Reintentar',
    statusHeading: 'Estado',
    attendedQuestion: '¿Asististe?',
  },

  // Formulario de evento (components/events/EventForm.tsx, docs/4_DESIGN.md §7.4)
  eventForm: {
    newTitle: 'Nuevo evento',
    editTitle: 'Editar evento',
    close: 'Cerrar',
    titleField: 'Título',
    descriptionField: 'Descripción',
    placeField: 'Lugar',
    required: 'obligatorio',
    start: 'Inicio',
    end: 'Término',
    startDate: 'Fecha de inicio',
    startTime: 'Hora de inicio',
    endDate: 'Fecha de término',
    endTime: 'Hora de término',
    tapToChange: 'Toca para cambiar',
    save: 'Guardar evento',
    created: 'Evento creado',
    saved: 'Cambios guardados',
    discardTitle: '¿Descartar los cambios?',
    keepEditing: 'Seguir editando',
    discard: 'Descartar',
  },

  // Errores de red al guardar o eliminar eventos (docs/4_DESIGN.md §7.4, §8)
  eventErrors: {
    offlineSave: 'Sin conexión. Tu evento no se guardó; inténtalo de nuevo.',
    offlineDelete: 'Sin conexión. El evento no se eliminó; inténtalo de nuevo.',
    offlineStatus: 'Sin conexión. El estado no se cambió; inténtalo de nuevo.',
    unknown: 'No se pudo completar la acción. Inténtalo de nuevo más tarde.',
  },

  // Dominio: etiquetas compartidas por varias pantallas (domain/)
  eventStatus: {
    pending: 'Sin respuesta',
    going: 'Asistiré',
    attended: 'Asistí',
    missed: 'No asistí',
    cancelled: 'Cancelado',
  },
  weatherCondition: {
    clear: 'Despejado',
    partly_cloudy: 'Parcialmente nublado',
    cloudy: 'Nublado',
    fog: 'Niebla',
    drizzle: 'Llovizna',
    rain: 'Lluvia',
    snow: 'Nieve',
    showers: 'Chubascos',
    thunderstorm: 'Tormenta',
    unknown: 'Condición desconocida',
  },
  dateFormat: {
    allDay: 'Todo el día',
  },
  // Calendario del dispositivo (services/deviceCalendar.ts, docs/2_DOMAIN.md §6.2)
  deviceCalendar: {
    // Se escribe en el título del evento exportado cuando pasa a `cancelled`.
    cancelledPrefix: 'Cancelado: ',
    add: 'Añadir a mi calendario',
    linkedExported: 'Ya está en tu calendario',
    linkedImported: 'Ya importado',
    pickerTitle: 'Elige un calendario',
    cancel: 'Cancelar',
    noCalendars:
      'No hay calendarios disponibles para guardar. Añade una cuenta en Ajustes > Cuentas.',
    settings: 'Ajustes',
    denied: 'Sin acceso a tu calendario. Puedes activarlo en Ajustes.',
    exported: 'Evento añadido a tu calendario',
    exportError: 'No se pudo añadir el evento. Inténtalo de nuevo.',
    // Resultado de propagar un cambio al evento exportado (docs/2_DOMAIN.md §6.2).
    syncMissing: 'El evento ya no estaba en tu calendario; se quitó el vínculo.',
    syncFailed: 'No se pudo actualizar tu calendario. Revisa el acceso en Ajustes.',
    unlinkFailed:
      'No se pudo quitar el evento de tu calendario. Quítalo desde tu app de calendario.',
  },
  // Importar del calendario (app/(app)/import.tsx, docs/4_DESIGN.md §7.6)
  importScreen: {
    title: 'Importar del calendario',
    back: 'Volver',
    from: 'Desde',
    to: 'Hasta',
    empty: 'No hay eventos en tu calendario en estas fechas.',
    loadError: 'No se pudieron leer los eventos de tu calendario.',
    retry: 'Reintentar',
    noAccess: 'Sin acceso a tu calendario. Puedes activarlo en Ajustes.',
    settings: 'Ajustes',
    untitled: 'Sin título',
    importN: 'Importar {count} eventos',
    importOne: 'Importar 1 evento',
    importedN: '{count} eventos importados',
    importedOne: '1 evento importado',
    importError: 'No se pudieron importar los eventos. Inténtalo de nuevo.',
    rowA11y: '{title}, {time}, calendario {calendar}',
  },
  // Permiso de calendario (docs/4_DESIGN.md §7.7)
  calendarPermission: {
    title: 'Acceso a tu calendario',
    body: 'Para añadir este evento a tu calendario o importar los que ya tienes.',
    continue: 'Continuar',
    notNow: 'Ahora no',
  },

  // Formulario: ubicación para el clima (components/weather/WeatherLocationField.tsx)
  weatherLocationField: {
    title: 'Ubicación para el clima',
    useCurrent: 'Usar mi ubicación actual',
    search: 'Buscar comuna o ciudad',
    remove: 'Quitar ubicación',
    chipA11y: 'Ubicación para el clima: {name}',
    servicesDisabled: 'Activa la ubicación del dispositivo e inténtalo de nuevo.',
    unavailable: 'No se pudo obtener tu ubicación. Inténtalo de nuevo.',
    denied: 'Sin acceso a tu ubicación. Puedes activarlo en Ajustes.',
    settings: 'Ajustes',
  },
  // Permiso de ubicación (docs/4_DESIGN.md §7.7)
  locationPermission: {
    title: 'Acceso a tu ubicación',
    body: 'Para mostrar el clima donde estás. Solo se usa al tocar Usar mi ubicación actual.',
    continue: 'Continuar',
    notNow: 'Ahora no',
  },
  // Buscar ubicación (components/weather/LocationSearchModal.tsx, docs/4_DESIGN.md §7.5)
  locationSearch: {
    title: 'Buscar ubicación',
    back: 'Volver al formulario',
    input: 'Comuna o ciudad',
    tooShort: 'Escribe al menos 2 letras.',
    loading: 'Buscando…',
    empty: 'No encontramos «{query}». Prueba con otro nombre.',
    error: 'No se pudo buscar. Revisa tu conexión.',
    retry: 'Reintentar',
    results: '{count} resultados',
    oneResult: '1 resultado',
  },

  // Detalle del evento: sección de clima (components/weather/WeatherSection.tsx)
  weatherSection: {
    title: 'Clima',
    loading: 'Cargando pronóstico…',
    offline: 'Sin conexión.',
    checkedAt: 'Consultado a las {time}',
    error: 'No se pudo obtener el pronóstico.',
    retry: 'Reintentar',
    retryA11y: 'Reintentar la consulta del pronóstico',
    tooFar:
      'El clima es incierto a más de una semana. Vuelve a consultar cuando falten 7 días o menos para el evento.',
    started: 'Este evento ya comenzó; no hay pronóstico disponible.',
    noLocation: 'Añade una ubicación para ver el clima.',
    addLocation: 'Añadir ubicación',
    addLocationA11y: 'Añadir una ubicación para ver el clima',
    temperature: '{value} °C',
    precipitation: 'Lluvia: {value} %',
    summaryA11y: '{condition}, {temperature} grados, probabilidad de lluvia {precipitation} %',
    attribution: 'Datos del clima: Open-Meteo (CC BY 4.0)',
  },

  eventValidation: {
    titleRequired: 'Escribe un título.',
    titleTooLong: 'El título puede tener hasta 100 caracteres.',
    descriptionTooLong: 'La descripción puede tener hasta 1000 caracteres.',
    placeTooLong: 'El lugar puede tener hasta 200 caracteres.',
    endsBeforeStart: 'El término debe ser posterior al inicio.',
    locationIncomplete: 'La ubicación para el clima está incompleta.',
  },
} as const;
