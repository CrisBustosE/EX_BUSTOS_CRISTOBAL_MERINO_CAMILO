import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/components/AuthProvider';
import { NoticeProvider } from '@/components/NoticeProvider';
import { useReduceMotion } from '@/hooks/useReduceMotion';

// Guarda de sesión: sin sesión se vuelve al login. Mientras se lee la sesión guardada no
// se pinta nada, para no mostrar un login que desaparece al instante.
export default function AppLayout() {
  const { session, loading } = useAuth();
  const reduceMotion = useReduceMotion();

  if (loading) return null;
  if (!session) return <Redirect href="/login" />;
  return (
    <NoticeProvider>
      <Stack screenOptions={{ headerShown: false, animation: reduceMotion ? 'none' : 'default' }} />
    </NoticeProvider>
  );
}
