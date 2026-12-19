import { useEffect } from 'react';

import { pruneForecastCache } from '@/services/forecastCache';

/**
 * Al abrir la app, elimina de la caché persistente los pronósticos de horas que ya pasaron.
 * Ver docs/2_DOMAIN.md §7.2.
 */
export function useForecastCacheCleanup(): void {
  useEffect(() => {
    // Si falla, no pasa nada: la limpieza se reintenta en la próxima apertura.
    pruneForecastCache().catch(() => undefined);
  }, []);
}
