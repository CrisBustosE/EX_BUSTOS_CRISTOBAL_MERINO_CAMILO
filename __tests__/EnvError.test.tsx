import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { EnvError } from '@/components/EnvError';
import { lightTheme } from '@/theme';

test('EnvError lists every missing variable', async () => {
  await render(
    <PaperProvider theme={lightTheme}>
      <EnvError names={['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY']} />
    </PaperProvider>,
  );

  expect(screen.getByText(/EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY/)).toBeTruthy();
});
