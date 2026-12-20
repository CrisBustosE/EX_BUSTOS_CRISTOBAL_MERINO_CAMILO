import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { AuthForm } from '@/components/auth/AuthForm';
import { strings } from '@/constants/strings';
import { signIn, signUp } from '@/services/auth';
import { lightTheme } from '@/theme';

jest.mock('@/services/auth', () => ({ signIn: jest.fn(), signUp: jest.fn() }));
jest.mock('expo-router', () => ({ Link: ({ children }: { children: unknown }) => children }));

const mockSignIn = jest.mocked(signIn);
const mockSignUp = jest.mocked(signUp);

async function renderForm(mode: 'login' | 'register') {
  await render(
    <PaperProvider theme={lightTheme}>
      <AuthForm mode={mode} />
    </PaperProvider>,
  );
}

async function fill(testID: string, text: string) {
  await fireEvent.changeText(screen.getByTestId(testID), text);
}

beforeEach(() => jest.clearAllMocks());

describe('login', () => {
  test('empty form shows field errors and does not call the server', async () => {
    await renderForm('login');
    await fireEvent.press(screen.getByTestId('auth-submit'));

    expect(await screen.findByText(strings.validation.emailRequired)).toBeTruthy();
    expect(screen.getByText(strings.validation.passwordRequired)).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  test('malformed email is rejected', async () => {
    await renderForm('login');
    await fill('auth-email', 'no-es-un-email');
    await fill('auth-password', 'secreto');
    await fireEvent.press(screen.getByTestId('auth-submit'));

    expect(await screen.findByText(strings.validation.emailInvalid)).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  test('sends the trimmed email and password', async () => {
    mockSignIn.mockResolvedValue(null);
    await renderForm('login');
    await fill('auth-email', '  a@b.cl ');
    await fill('auth-password', 'secreto');
    await fireEvent.press(screen.getByTestId('auth-submit'));

    await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('a@b.cl', 'secreto'));
  });

  test.each(['invalidCredentials', 'offline'] as const)(
    'server failure %s shows its message',
    async (failure) => {
      mockSignIn.mockResolvedValue(failure);
      await renderForm('login');
      await fill('auth-email', 'a@b.cl');
      await fill('auth-password', 'secreto');
      await fireEvent.press(screen.getByTestId('auth-submit'));

      expect(await screen.findByText(strings.authErrors[failure])).toBeTruthy();
    },
  );
});

describe('register', () => {
  test('short password and mismatched confirmation show errors', async () => {
    await renderForm('register');
    await fill('auth-email', 'a@b.cl');
    await fill('auth-password', '123');
    await fill('auth-confirm-password', '456');
    await fireEvent.press(screen.getByTestId('auth-submit'));

    expect(await screen.findByText(strings.validation.passwordShort)).toBeTruthy();
    expect(screen.getByText(strings.validation.passwordMismatch)).toBeTruthy();
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  test('duplicate email shows the "already registered" message', async () => {
    mockSignUp.mockResolvedValue('emailTaken');
    await renderForm('register');
    await fill('auth-email', 'a@b.cl');
    await fill('auth-password', 'secreto');
    await fill('auth-confirm-password', 'secreto');
    await fireEvent.press(screen.getByTestId('auth-submit'));

    expect(await screen.findByText(strings.authErrors.emailTaken)).toBeTruthy();
    expect(mockSignUp).toHaveBeenCalledWith('a@b.cl', 'secreto');
  });
});
