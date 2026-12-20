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
    signOut: 'Cerrar sesión',
    signOutTitle: '¿Cerrar sesión?',
    cancel: 'Cancelar',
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
