import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/components/AuthProvider';
import { NoticeProvider } from '@/components/NoticeProvider';

// Guarda de sesión: sin sesión se vuelve al login. Mientras se lee la sesión guardada no
// se pinta nada, para no mostrar un login que desaparece al instante.
export default function AppLayout() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (!session) return <Redirect href="/login" />;
  return (
    <NoticeProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </NoticeProvider>
  );
}
