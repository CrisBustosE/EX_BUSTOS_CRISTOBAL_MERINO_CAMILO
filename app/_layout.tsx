import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { AuthProvider } from '@/components/AuthProvider';
import { EnvError } from '@/components/EnvError';
import { useForecastCacheCleanup } from '@/hooks/useForecastCacheCleanup';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { missingEnv } from '@/lib/env';
import { queryClient } from '@/lib/queryClient';
import { darkTheme, lightTheme } from '@/theme';

export default function RootLayout() {
  const base = useColorScheme() === 'dark' ? darkTheme : lightTheme;
  const reduceMotion = useReduceMotion();
  // Con "reducir animaciones" activo, Paper (diálogos, ripples, menús) anima con escala 0.
  const theme = reduceMotion ? { ...base, animation: { ...base.animation, scale: 0 } } : base;
  useForecastCacheCleanup();

  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={theme}>
        <StatusBar style="auto" />
        {missingEnv.length > 0 ? (
          <EnvError names={missingEnv} />
        ) : (
          <AuthProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: reduceMotion ? 'none' : 'default',
                contentStyle: { backgroundColor: theme.colors.background },
              }}
            />
          </AuthProvider>
        )}
      </PaperProvider>
    </QueryClientProvider>
  );
}
