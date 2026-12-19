import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { onSessionChange } from '@/services/auth';

type AuthState = {
  session: Session | null;
  /** `true` hasta que se lee la sesión guardada; evita parpadeo de la pantalla de login. */
  loading: boolean;
};

const AuthContext = createContext<AuthState>({ session: null, loading: true });

/** Provee la sesión de Supabase a toda la app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true });

  useEffect(() => onSessionChange((session) => setState({ session, loading: false })), []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

/** Sesión actual y si todavía se está leyendo. */
export function useAuth(): AuthState {
  return useContext(AuthContext);
}
