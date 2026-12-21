import { StyleSheet } from 'react-native';
import { Button, type ButtonProps } from 'react-native-paper';

/**
 * Botón de Paper con área táctil mínima de 48 dp (docs/4_DESIGN.md §9).
 * Paper mide 40 dp por defecto; centralizarlo aquí evita repetir `contentStyle`
 * en cada pantalla (patrón wrapper).
 */
export function AppButton({ contentStyle, ...props }: ButtonProps) {
  return <Button {...props} contentStyle={[styles.content, contentStyle]} />;
}

const styles = StyleSheet.create({
  content: { minHeight: 48 },
});
