import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Snackbar } from 'react-native-paper';

const NoticeContext = createContext<(message: string) => void>(() => {});

/**
 * Muestra un `Snackbar` único para toda la sección autenticada. Vive en el layout y no en cada
 * pantalla para que el aviso ("Evento eliminado") sobreviva a la navegación que lo sigue.
 * Patrón Provider / Context (docs/3_STACK.md §2.2).
 */
export function NoticeProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);

  const show = useCallback((text: string) => {
    setMessage(text);
    setVisible(true);
  }, []);
  const value = useMemo(() => show, [show]);

  return (
    <NoticeContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        <Snackbar
          visible={visible}
          onDismiss={() => setVisible(false)}
          duration={4000}
          testID="notice-snackbar"
        >
          {message}
        </Snackbar>
      </View>
    </NoticeContext.Provider>
  );
}

/** Función que muestra un aviso breve al usuario. */
export function useNotice(): (message: string) => void {
  return useContext(NoticeContext);
}
