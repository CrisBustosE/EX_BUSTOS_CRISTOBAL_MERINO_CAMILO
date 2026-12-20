import { $ } from '@wdio/globals';

// El resource-id llega igual al testID (sin prefijo de paquete), así que se usa el
// selector nativo de UiAutomator2 y no el atajo `id=` de WebdriverIO.
const quote = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

export const byTestId = (id: string) => $(`android=new UiSelector().resourceId(${quote(id)})`);

export const byText = (text: string) => $(`android=new UiSelector().text(${quote(text)})`);

/** Elemento cuyo `accessibilityLabel` (content-desc) empieza con `prefix`. */
export const byLabelStartingWith = (prefix: string) =>
  $(`android=new UiSelector().descriptionStartsWith(${quote(prefix)})`);

/**
 * Desplaza el primer contenedor desplazable hasta que el elemento con ese `testID` quede a la
 * vista. Sirve para "Guardar evento", que está al final del formulario (docs/4_DESIGN.md §7.4).
 */
export const scrollToTestId = (id: string) =>
  $(
    `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId(${quote(id)}))`,
  );

/** Elemento por su `accessibilityLabel` exacto (content-desc), p. ej. el ✕ de un Chip. */
export const byLabel = (label: string) => $(`~${label}`);

/**
 * Elemento cuyo resource-id calza con la expresión regular (p. ej. botones del sistema).
 * El patrón no debe llevar `\`: UiAutomator2 no deshace el escape de quote().
 */
export const byResourceIdMatching = (pattern: string) =>
  $(`android=new UiSelector().resourceIdMatches(${quote(pattern)})`);
