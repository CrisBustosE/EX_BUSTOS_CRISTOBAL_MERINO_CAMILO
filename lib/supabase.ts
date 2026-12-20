import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { env } from '@/lib/env';
import type { Database } from '@/types/database';

const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Con una conexión que "existe" pero no responde, `fetch` puede colgarse indefinidamente:
 * se aborta a los 10 s y el error se trata como falta de conexión (ver `services/events.ts`).
 */
const fetchWithTimeout: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  // Se respeta una señal propia del llamador, si la hay.
  init?.signal?.addEventListener('abort', () => controller.abort());
  return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
};

/**
 * Cliente único de Supabase (docs/3_STACK.md §3.3). Solo usa la anon key: la protección
 * real de los datos es RLS.
 *
 * Si falta el .env, el layout raíz muestra `EnvError` antes de usar el cliente; los valores
 * de relleno solo evitan que `createClient` lance al importar este módulo.
 */
export const supabase = createClient<Database>(
  env.supabaseUrl || 'http://localhost',
  env.supabaseAnonKey || 'missing-anon-key',
  {
    global: { fetch: fetchWithTimeout },
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// En segundo plano el timer de renovación del token no corre en Android: se enlaza al
// estado de la app. Se registra una sola vez, al cargar el módulo.
AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
