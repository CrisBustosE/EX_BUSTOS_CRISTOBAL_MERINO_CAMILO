import type { ComponentRef, Ref } from 'react';
import { TextInput as NativeTextInput } from 'react-native';
import { TextInput, type TextInputProps } from 'react-native-paper';

/**
 * Campo de Paper cuyo nombre accesible es el `hint` nativo (patrón wrapper).
 *
 * En un campo editable no se usa `accessibilityLabel`: llega a Android como
 * `contentDescription` y TalkBack puede leerlo en lugar de lo escrito. El placeholder es
 * transparente porque el rótulo visible ya lo pinta Paper. Es la excepción a la regla de
 * `accessibilityLabel` de docs/4_DESIGN.md §9.
 *
 * @param hint nombre que anuncia el lector de pantalla.
 */
export function AppTextInput({ hint, ...props }: TextInputProps & { hint: string }) {
  return (
    <TextInput
      {...props}
      render={(input) => (
        <NativeTextInput
          {...input}
          // Paper declara el ref con el tipo antiguo de React Native.
          ref={input.ref as Ref<ComponentRef<typeof NativeTextInput>>}
          placeholder={hint}
          placeholderTextColor="transparent"
        />
      )}
    />
  );
}
