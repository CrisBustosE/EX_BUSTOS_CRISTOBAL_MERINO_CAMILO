import { useState } from 'react';
import { Appbar, Button, Dialog, Menu, Portal } from 'react-native-paper';

import { strings } from '@/constants/strings';
import { signOut } from '@/services/auth';
import { touchTarget } from '@/theme';

/**
 * Menú "⋮" de la barra superior del calendario (docs/4_DESIGN.md §7.2). Cerrar sesión pide
 * confirmación; "Importar del calendario" se suma en la fase 7.
 */
export function AppMenu() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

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
          title={strings.menu.signOut}
          onPress={() => {
            setMenuVisible(false);
            setConfirmVisible(true);
          }}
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
            <Button
              onPress={() => setConfirmVisible(false)}
              testID="sign-out-cancel"
              accessibilityLabel={strings.menu.cancel}
            >
              {strings.menu.cancel}
            </Button>
            <Button
              onPress={() => {
                setConfirmVisible(false);
                void signOut();
              }}
              testID="sign-out-confirm"
              accessibilityLabel={strings.menu.signOut}
            >
              {strings.menu.signOut}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}
