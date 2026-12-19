import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClient } from '@tanstack/react-query';

import { OfflineError } from '@/services/events';

// Avisa a TanStack Query cuando vuelve la red para que reintente las consultas con error.
// Se espera a `isInternetReachable`: justo al reconectar el dispositivo figura conectado pero
// sin salida a internet, y un refetch en ese instante volvería a fallar.
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) =>
    setOnline(state.isConnected !== false && state.isInternetReachable !== false),
  ),
);

/**
 * Con red irregular: un solo reintento tras 1 s (cubre un corte breve) y, si el dispositivo
 * declara no tener red, falla de inmediato. `networkMode: 'always'` evita que una consulta
 * quede pausada con spinner infinito; la pantalla muestra el error con "Reintentar" y, al volver
 * la red, se reintenta sola (con ese modo, `refetchOnReconnect` hay que activarlo a mano).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      refetchOnReconnect: true,
      retry: (count, error) => !(error instanceof OfflineError) && count < 1,
      retryDelay: 1000,
    },
    mutations: { networkMode: 'always' },
  },
});
