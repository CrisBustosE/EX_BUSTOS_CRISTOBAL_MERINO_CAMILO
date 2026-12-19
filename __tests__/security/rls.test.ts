/**
 * Suite de seguridad de la tabla `events` (docs/3_STACK.md §6.3).
 *
 * Corre contra el proyecto Supabase real con la anon key, iniciando sesión con
 * los usuarios de prueba A y B (ya creados y confirmados desde el panel).
 * Credenciales en `.env.test` (no versionado). Se ejecuta con `npm run test:rls`.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.test', quiet: true });

const RLS_VIOLATION = '42501';
const CHECK_VIOLATION = '23514';

// Acceso estático a process.env: la regla expo/no-dynamic-env-var prohíbe process.env[name].
const env = {
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  TEST_USER_A_EMAIL: process.env.TEST_USER_A_EMAIL,
  TEST_USER_A_PASSWORD: process.env.TEST_USER_A_PASSWORD,
  TEST_USER_B_EMAIL: process.env.TEST_USER_B_EMAIL,
  TEST_USER_B_PASSWORD: process.env.TEST_USER_B_PASSWORD,
};

function requireEnv(name: keyof typeof env): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Falta la variable ${name} en .env.test`);
  }
  return value;
}

const url = requireEnv('EXPO_PUBLIC_SUPABASE_URL');
const anonKey = requireEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY');

type EventRow = {
  id: string;
  user_id: string;
  title: string;
};

type EventInsert = {
  user_id?: string;
  title: string;
  starts_at: string;
  ends_at: string;
  status?: string;
  weather_location_name?: string | null;
  weather_latitude?: number | null;
  weather_longitude?: number | null;
};

function newClient(): SupabaseClient {
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function signIn(
  emailVar: 'TEST_USER_A_EMAIL' | 'TEST_USER_B_EMAIL',
  passwordVar: 'TEST_USER_A_PASSWORD' | 'TEST_USER_B_PASSWORD',
): Promise<{ client: SupabaseClient; userId: string }> {
  const client = newClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: requireEnv(emailVar),
    password: requireEnv(passwordVar),
  });
  if (error || !data.user) {
    throw new Error(
      `No se pudo iniciar sesión con ${emailVar}: ${error?.message ?? 'sin usuario'}`,
    );
  }
  return { client, userId: data.user.id };
}

function validEvent(title: string): EventInsert {
  const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return { title, starts_at: start.toISOString(), ends_at: end.toISOString() };
}

describe('RLS de la tabla events', () => {
  let a: { client: SupabaseClient; userId: string };
  let b: { client: SupabaseClient; userId: string };
  let eventOfA: EventRow;
  const createdByA: string[] = [];
  const createdByB: string[] = [];

  beforeAll(async () => {
    a = await signIn('TEST_USER_A_EMAIL', 'TEST_USER_A_PASSWORD');
    b = await signIn('TEST_USER_B_EMAIL', 'TEST_USER_B_PASSWORD');

    const { data, error } = await a.client
      .from('events')
      .insert(validEvent('[rls-test] Evento de A'))
      .select('id, user_id, title')
      .single<EventRow>();
    if (error || !data) {
      throw new Error(`No se pudo crear el evento de A: ${error?.message ?? 'sin datos'}`);
    }
    eventOfA = data;
    createdByA.push(data.id);
  });

  afterAll(async () => {
    if (a && createdByA.length > 0) {
      await a.client.from('events').delete().in('id', createdByA);
    }
    if (b && createdByB.length > 0) {
      await b.client.from('events').delete().in('id', createdByB);
    }
    await Promise.all([a?.client.auth.signOut(), b?.client.auth.signOut()]);
  });

  describe('aislamiento entre usuarios', () => {
    it('asigna el user_id del usuario autenticado por defecto', () => {
      expect(eventOfA.user_id).toBe(a.userId);
    });

    it('A ve su propio evento', async () => {
      const { data, error } = await a.client.from('events').select('id').eq('id', eventOfA.id);
      expect(error).toBeNull();
      expect(data).toHaveLength(1);
    });

    it('B no puede leer eventos de A', async () => {
      const { data, error } = await b.client.from('events').select('id').eq('id', eventOfA.id);
      expect(error).toBeNull();
      expect(data).toEqual([]);
    });

    it('B no puede editar eventos de A', async () => {
      const { data, error } = await b.client
        .from('events')
        .update({ title: '[rls-test] editado por B' })
        .eq('id', eventOfA.id)
        .select('id');
      expect(error).toBeNull();
      expect(data).toEqual([]);

      const { data: check } = await a.client
        .from('events')
        .select('title')
        .eq('id', eventOfA.id)
        .single<{ title: string }>();
      expect(check?.title).toBe(eventOfA.title);
    });

    it('B no puede borrar eventos de A', async () => {
      const { data, error } = await b.client
        .from('events')
        .delete()
        .eq('id', eventOfA.id)
        .select('id');
      expect(error).toBeNull();
      expect(data).toEqual([]);

      const { data: check } = await a.client.from('events').select('id').eq('id', eventOfA.id);
      expect(check).toHaveLength(1);
    });

    it('B no puede insertar un evento con el user_id de A', async () => {
      const { error } = await b.client
        .from('events')
        .insert({ ...validEvent('[rls-test] suplantación'), user_id: a.userId });
      expect(error?.code).toBe(RLS_VIOLATION);
    });

    it('B no puede reasignar su evento a A', async () => {
      const { data: own, error: insertError } = await b.client
        .from('events')
        .insert(validEvent('[rls-test] Evento de B'))
        .select('id')
        .single<{ id: string }>();
      expect(insertError).toBeNull();
      if (own) createdByB.push(own.id);

      const { error } = await b.client
        .from('events')
        .update({ user_id: a.userId })
        .eq('id', own?.id ?? '');
      expect(error?.code).toBe(RLS_VIOLATION);
    });
  });

  describe('restricciones check', () => {
    const cases: [string, (base: EventInsert) => EventInsert][] = [
      ['título vacío', (base) => ({ ...base, title: '   ' })],
      ['término igual al inicio', (base) => ({ ...base, ends_at: base.starts_at })],
      ['status inválido', (base) => ({ ...base, status: 'maybe' })],
      [
        'ubicación para el clima incompleta',
        (base) => ({ ...base, weather_location_name: 'Coquimbo', weather_latitude: -29.95 }),
      ],
    ];

    it.each(cases)('rechaza %s', async (_label, build) => {
      const row = build(validEvent('[rls-test] check'));

      const { data, error } = await a.client.from('events').insert(row).select('id');
      if (data) createdByA.push(...data.map((r: { id: string }) => r.id));
      expect(error?.code).toBe(CHECK_VIOLATION);
    });
  });
});
