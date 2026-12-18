// Expo solo incrusta EXPO_PUBLIC_* si se referencian de forma estática.
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const missingEnv = [
  !env.supabaseUrl && 'EXPO_PUBLIC_SUPABASE_URL',
  !env.supabaseAnonKey && 'EXPO_PUBLIC_SUPABASE_ANON_KEY',
].filter((name): name is string => !!name);
