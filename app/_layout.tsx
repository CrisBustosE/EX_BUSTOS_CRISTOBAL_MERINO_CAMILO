import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { AuthProvider } from '@/components/AuthProvider';
import { EnvError } from '@/components/EnvError';
import { useForecastCacheCleanup } from '@/hooks/useForecastCacheCleanup';
import { missingEnv } from '@/lib/env';
import { queryClient } from '@/lib/queryClient';
import { darkTheme, lightTheme } from '@/theme';

export default function RootLayout() {
  const theme = useColorScheme() === 'dark' ? darkTheme : lightTheme;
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
                contentStyle: { backgroundColor: theme.colors.background },
              }}
            />
          </AuthProvider>
        )}
      </PaperProvider>
    </QueryClientProvider>
  );
}
