import { createClient } from '@supabase/supabase-js';

// Preparación de datos para el E2E: crea eventos directamente en Supabase con la sesión del
// usuario de prueba (anon key + RLS, igual que la app). Se usa solo cuando el formulario no
// puede crear el caso, por ejemplo un evento que ya comenzó: el selector de fecha es nativo.

function client() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'Faltan EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_ANON_KEY en el .env de la raíz',
    );
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Evento a crear: instantes en ISO con desfase (`2026-12-19T12:00:00-03:00`). */
export type SeedEvent = { title: string; startsAt: string; endsAt: string };

/** Inicia sesión como el usuario de prueba y crea sus eventos. `user_id` lo pone la base. */
export async function seedEvents(
  email: string,
  password: string,
  events: SeedEvent[],
): Promise<void> {
  const supabase = client();
  const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError)
    throw new Error(`No se pudo iniciar sesión para preparar datos: ${authError.message}`);
  const { error } = await supabase
    .from('events')
    .insert(
      events.map((event) => ({
        title: event.title,
        starts_at: event.startsAt,
        ends_at: event.endsAt,
      })),
    );
  await supabase.auth.signOut();
  if (error) throw new Error(`No se pudieron crear los eventos de prueba: ${error.message}`);
}
