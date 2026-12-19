import { isAuthRetryableFetchError, type Session } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

/** Causa de fallo de una operación de autenticación; la UI la traduce a un mensaje. */
export type AuthFailure = 'invalidCredentials' | 'emailTaken' | 'offline' | 'unknown';

type AuthResult = { error: { code?: string } | null };

function toFailure({ error }: AuthResult): AuthFailure | null {
  if (!error) return null;
  if (isAuthRetryableFetchError(error)) return 'offline';
  if (error.code === 'invalid_credentials') return 'invalidCredentials';
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return 'emailTaken';
  return 'unknown';
}

/** Inicia sesión con email y contraseña. Devuelve `null` si salió bien. */
export async function signIn(email: string, password: string): Promise<AuthFailure | null> {
  return toFailure(await supabase.auth.signInWithPassword({ email, password }));
}

/**
 * Crea la cuenta. El proyecto tiene "Confirm email" desactivado, así que `signUp` ya
 * devuelve la sesión y el guard de rutas lleva al usuario al calendario.
 */
export async function signUp(email: string, password: string): Promise<AuthFailure | null> {
  return toFailure(await supabase.auth.signUp({ email, password }));
}

/** Cierra la sesión y borra el token guardado en el dispositivo. */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Avisa de la sesión actual y de sus cambios. Supabase emite `INITIAL_SESSION` al
 * suscribirse, con la sesión guardada en AsyncStorage (o `null`). Devuelve la función
 * para cancelar la suscripción.
 */
export function onSessionChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
