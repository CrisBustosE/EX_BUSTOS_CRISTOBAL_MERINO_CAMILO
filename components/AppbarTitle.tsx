import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  View,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { Appbar, Text } from 'react-native-paper';

const FOCUS_DELAY_MS = 400;

type Props = { title: string; numberOfLines?: number; style?: StyleProp<ViewStyle> };

/**
 * Título de pantalla en el `Appbar` que recibe el foco de TalkBack al abrirse
 * (docs/4_DESIGN.md §9). Sin esto el foco cae en el primer elemento del árbol, el botón
 * "Volver", y el usuario no escucha en qué pantalla está.
 */
export function AppbarTitle({ title, numberOfLines = 1, style }: Props) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);

  useEffect(() => {
    // Se espera a que termine la transición (~300 ms): antes, el foco se pierde al montarse.
    const timer = setTimeout(() => {
      const handle = findNodeHandle(ref.current);
      if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
    }, FOCUS_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Appbar.Content
      style={style}
      title={
        <View ref={ref} accessible tabIndex={-1} accessibilityRole="header">
          <Text variant="titleLarge" numberOfLines={numberOfLines}>
            {title}
          </Text>
        </View>
      }
    />
  );
}

// Paper solo da el margen izquierdo (y lo pasa en `style`) al hijo de la barra que se llama
// así; sin esto el título queda pegado al borde cuando no hay botón "Volver" delante.
AppbarTitle.displayName = 'Appbar.Content';
