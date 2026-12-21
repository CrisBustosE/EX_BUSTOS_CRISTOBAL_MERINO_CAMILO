import { useEffect, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, View } from 'react-native';
import { Appbar, Text } from 'react-native-paper';

const FOCUS_DELAY_MS = 400;

type Props = { title: string; numberOfLines?: number };

/**
 * Título de pantalla en el `Appbar` que recibe el foco de TalkBack al abrirse
 * (docs/4_DESIGN.md §9). Sin esto el foco cae en el primer elemento del árbol, el botón
 * "Volver", y el usuario no escucha en qué pantalla está.
 */
export function AppbarTitle({ title, numberOfLines = 1 }: Props) {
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
