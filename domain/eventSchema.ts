import { z } from 'zod';

import { strings } from '@/constants/strings';
import type { EventInput } from '@/domain/types';

const messages = strings.eventValidation;

// Validación en el cliente con Zod: da errores claros por campo antes de llamar a Supabase.
// La base de datos repite las mismas reglas con `check` (docs/2_DOMAIN.md §7.1), así que
// esta capa es para la experiencia del usuario, no la única defensa.

/** Texto opcional: se recortan los espacios y el texto vacío se guarda como `null`. */
function optionalText(max: number, tooLong: string) {
  return z
    .string()
    .trim()
    .max(max, { error: tooLong })
    .transform((value) => (value === '' ? null : value));
}

const weatherLocationSchema = z.object(
  {
    name: z.string().trim().min(1, { error: messages.locationIncomplete }),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  },
  { error: messages.locationIncomplete },
);

/**
 * Esquema del formulario de evento. Recibe los valores del formulario y devuelve un
 * `EventInput` normalizado (textos recortados, vacíos como `null`).
 * Reglas de docs/2_DOMAIN.md §3.2: título 1–100, descripción ≤ 1000, lugar ≤ 200,
 * `endsAt > startsAt` y ubicación para el clima todo o nada (§4.1).
 */
export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { error: messages.titleRequired })
      .max(100, { error: messages.titleTooLong }),
    description: optionalText(1000, messages.descriptionTooLong),
    startsAt: z.date(),
    endsAt: z.date(),
    place: optionalText(200, messages.placeTooLong),
    weatherLocation: weatherLocationSchema.nullable(),
  })
  .refine((values) => values.endsAt.getTime() > values.startsAt.getTime(), {
    error: messages.endsBeforeStart,
    path: ['endsAt'],
    // Se evalúa aunque otros campos (por ejemplo, el título) tengan errores, para mostrar
    // todos los avisos a la vez; solo se omite si las fechas mismas no son válidas.
    when: (payload) =>
      payload.issues.every(
        (issue) =>
          issue.path !== undefined &&
          issue.path.length > 0 &&
          issue.path[0] !== 'startsAt' &&
          issue.path[0] !== 'endsAt',
      ),
  });

/** Valores que entrega el formulario antes de validar. */
export type EventFormValues = z.input<typeof eventFormSchema>;

/**
 * Valida los valores del formulario. Si son válidos devuelve el `EventInput` normalizado;
 * si no, los mensajes de error por campo (el primero de cada campo).
 */
export function validateEventForm(
  values: EventFormValues,
):
  | { success: true; data: EventInput }
  | { success: false; errors: Partial<Record<keyof EventFormValues, string>> } {
  const result = eventFormSchema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors: Partial<Record<keyof EventFormValues, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof EventFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}
