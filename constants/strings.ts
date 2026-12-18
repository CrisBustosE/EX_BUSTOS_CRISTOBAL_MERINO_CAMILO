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
} as const;
