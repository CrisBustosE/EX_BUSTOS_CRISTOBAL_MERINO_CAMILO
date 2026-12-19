import { z } from 'zod';

import { strings } from '@/constants/strings';

/** Largo mínimo de contraseña de Supabase Auth (valor por defecto del proyecto). */
export const MIN_PASSWORD_LENGTH = 6;

/**
 * Validación de los formularios de acceso (docs/4_DESIGN.md §7.1). En login solo se exige
 * que la contraseña no esté vacía: el servidor decide si es correcta. En registro se exige
 * el largo mínimo y que la confirmación coincida.
 */
export function authSchema(mode: 'login' | 'register') {
  const v = strings.validation;
  const register = mode === 'register';

  return z
    .object({
      email: z.string().trim().min(1, v.emailRequired).pipe(z.email(v.emailInvalid)),
      password: register
        ? z.string().min(1, v.passwordRequired).min(MIN_PASSWORD_LENGTH, v.passwordShort)
        : z.string().min(1, v.passwordRequired),
      confirmPassword: z.string(),
    })
    .refine((values) => !register || values.password === values.confirmPassword, {
      message: v.passwordMismatch,
      path: ['confirmPassword'],
    });
}

export type AuthValues = z.infer<ReturnType<typeof authSchema>>;
