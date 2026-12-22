import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { Appbar, Dialog, Menu, Portal } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';

import { strings } from '@/constants/strings';
import { signOut } from '@/services/auth';
import { touchTarget } from '@/theme';

type Props = { visible: boolean; onVisibleChange: (visible: boolean) => void };

/**
 * Menú "⋮" de la barra superior del calendario (docs/4_DESIGN.md §7.2). Cerrar sesión pide
 * confirmación; "Importar del calendario" abre la pantalla de importación. La visibilidad la
 * controla la pantalla, que oculta su contenido al lector mientras el menú está abierto.
 */
export function AppMenu({ visible: menuVisible, onVisibleChange: setMenuVisible }: Props) {
  const router = useRouter();
  const [confirmVisible, setConfirmVisible] = useState(false);

  // El `Menu` de Paper se cierra con Atrás pero no consume el evento, y Android salía de la app.
  useEffect(() => {
    if (!menuVisible) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setMenuVisible(false);
      return true;
    });
    return () => back.remove();
  }, [menuVisible, setMenuVisible]);

  // Con teclado se puede activar algo detrás del menú abierto; sin esto el menú quedaba
  // flotando sobre la pantalla siguiente.
  useFocusEffect(useCallback(() => () => setMenuVisible(false), [setMenuVisible]));

  return (
    <>
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <Appbar.Action
            icon="dots-vertical"
            style={touchTarget}
            onPress={() => setMenuVisible(true)}
            testID="menu-open"
            accessibilityLabel={strings.menu.more}
          />
        }
      >
        <Menu.Item
          title={strings.menu.importCalendar}
          onPress={() => {
            setMenuVisible(false);
            router.push('/import');
          }}
          style={{ maxWidth: 360 }}
          testID="menu-import"
          accessibilityLabel={strings.menu.importCalendar}
        />
        <Menu.Item
          title={strings.menu.signOut}
          onPress={() => {
            setMenuVisible(false);
            setConfirmVisible(true);
          }}
          style={{ maxWidth: 360 }}
          testID="menu-sign-out"
          accessibilityLabel={strings.menu.signOut}
        />
      </Menu>

      <Portal>
        <Dialog
          visible={confirmVisible}
          onDismiss={() => setConfirmVisible(false)}
          testID="sign-out-dialog"
        >
          <Dialog.Title accessibilityRole="header">{strings.menu.signOutTitle}</Dialog.Title>
          <Dialog.Actions>
            <AppButton
              onPress={() => setConfirmVisible(false)}
              testID="sign-out-cancel"
              accessibilityLabel={strings.menu.cancel}
            >
              {strings.menu.cancel}
            </AppButton>
            <AppButton
              onPress={() => {
                setConfirmVisible(false);
                void signOut();
              }}
              testID="sign-out-confirm"
              accessibilityLabel={strings.menu.signOut}
            >
              {strings.menu.signOut}
            </AppButton>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}
