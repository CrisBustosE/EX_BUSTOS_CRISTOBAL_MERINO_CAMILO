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
  eventValidation: {
    titleRequired: 'Escribe un título.',
    titleTooLong: 'El título puede tener hasta 100 caracteres.',
    descriptionTooLong: 'La descripción puede tener hasta 1000 caracteres.',
    placeTooLong: 'El lugar puede tener hasta 200 caracteres.',
    endsBeforeStart: 'El término debe ser posterior al inicio.',
    locationIncomplete: 'La ubicación para el clima está incompleta.',
  },
} as const;
