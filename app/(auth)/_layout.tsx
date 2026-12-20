import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/components/AuthProvider';

// Con sesión activa no se muestran login ni registro.
export default function AuthLayout() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (session) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
