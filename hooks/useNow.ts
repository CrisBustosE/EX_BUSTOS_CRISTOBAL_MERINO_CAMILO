import { useEffect, useState } from 'react';

// setTimeout se dispara al instante con retardos > 2^31 - 1 ms.
const MAX_DELAY = 2_147_483_647;

/**
 * Hora actual que se refresca justo al llegar `target`, para que la UI cambie sola cuando un
 * evento comienza (docs/2_DOMAIN.md §5.1: las opciones de estado cambian al pasar `startsAt`).
 */
export function useNow(target?: Date): Date {
  const [now, setNow] = useState(() => new Date());
  const targetMs = target?.getTime();

  useEffect(() => {
    if (targetMs === undefined) return;
    const delay = targetMs - Date.now();
    if (delay <= 0) return;
    const timer = setTimeout(() => setNow(new Date()), Math.min(delay, MAX_DELAY));
    return () => clearTimeout(timer);
  }, [targetMs]);

  return now;
}
