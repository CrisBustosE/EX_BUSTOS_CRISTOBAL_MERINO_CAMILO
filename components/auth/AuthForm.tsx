import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HelperText, Snackbar, Text, TextInput } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';
import { AppTextInput } from '@/components/AppTextInput';

import { strings } from '@/constants/strings';
import { authSchema, type AuthValues } from '@/domain/authSchema';
import { signIn, signUp, type AuthFailure } from '@/services/auth';
import { touchTarget, useAppTheme } from '@/theme';

type Props = { mode: 'login' | 'register' };

/** Formulario compartido de Iniciar sesión y Crear cuenta (docs/4_DESIGN.md §7.1). */
export function AuthForm({ mode }: Props) {
  const { colors } = useAppTheme();
  const register = mode === 'register';
  const texts = register ? strings.register : strings.login;

  const [showPassword, setShowPassword] = useState(false);
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const schema = useMemo(() => authSchema(mode), [mode]);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  // Si sale bien no se navega aquí: el guard de rutas reacciona a la nueva sesión.
  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFailure(await (register ? signUp : signIn)(email, password));
  });

  const passwordIcon = (
    <TextInput.Icon
      icon={showPassword ? 'eye-off' : 'eye'}
      style={touchTarget}
      onPress={() => setShowPassword((visible) => !visible)}
      testID="auth-toggle-password"
      accessibilityLabel={
        showPassword ? strings.authFields.hidePassword : strings.authFields.showPassword
      }
    />
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Con edge-to-edge, `adjustResize` no encoge la vista: sin el relleno, el teclado tapa
          campos y botones sin poder desplazarse hasta ellos (docs/4_DESIGN.md §9). */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16, gap: 8 }}
        >
          <Text
            variant="headlineSmall"
            style={{ color: colors.primary }}
            accessibilityRole="header"
          >
            {strings.app.name}
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant, marginBottom: 16 }}>
            {strings.app.tagline}
          </Text>

          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <>
                <AppTextInput
                  mode="outlined"
                  label={strings.authFields.email}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  error={!!errors.email}
                  testID="auth-email"
                  hint={strings.authFields.email}
                />
                <FieldError message={errors.email?.message} testID="auth-email-error" />
              </>
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <>
                <AppTextInput
                  mode="outlined"
                  label={strings.authFields.password}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete={register ? 'new-password' : 'current-password'}
                  textContentType={register ? 'newPassword' : 'password'}
                  right={passwordIcon}
                  error={!!errors.password}
                  testID="auth-password"
                  hint={strings.authFields.password}
                />
                <FieldError message={errors.password?.message} testID="auth-password-error" />
              </>
            )}
          />

          {register && (
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field }) => (
                <>
                  <AppTextInput
                    mode="outlined"
                    label={strings.authFields.confirmPassword}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    error={!!errors.confirmPassword}
                    testID="auth-confirm-password"
                    hint={strings.authFields.confirmPassword}
                  />
                  <FieldError
                    message={errors.confirmPassword?.message}
                    testID="auth-confirm-password-error"
                  />
                </>
              )}
            />
          )}

          <AppButton
            mode="contained"
            onPress={() => void onSubmit()}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={{ marginTop: 16 }}
            testID="auth-submit"
            accessibilityLabel={texts.submit}
          >
            {texts.submit}
          </AppButton>

          <Link href={register ? '/login' : '/register'} replace asChild>
            <AppButton
              mode="text"
              testID="auth-switch"
              accessibilityLabel={
                register ? strings.register.goToLogin : strings.login.goToRegister
              }
            >
              {register ? strings.register.goToLogin : strings.login.goToRegister}
            </AppButton>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={!!failure}
        onDismiss={() => setFailure(null)}
        duration={5000}
        testID="auth-snackbar"
      >
        {failure ? strings.authErrors[failure] : ''}
      </Snackbar>
    </SafeAreaView>
  );
}

// Anuncia el error a TalkBack (docs/4_DESIGN.md §9) y no ocupa espacio si no hay error.
function FieldError({ message, testID }: { message?: string; testID: string }) {
  return (
    <HelperText type="error" visible={!!message} accessibilityLiveRegion="polite" testID={testID}>
      {message}
    </HelperText>
  );
}
