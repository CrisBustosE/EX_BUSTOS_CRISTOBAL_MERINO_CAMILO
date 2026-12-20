import { resetApp } from '../helpers/app';
import { expectLoginScreen } from '../helpers/auth';

describe('Smoke', () => {
  beforeEach(async () => {
    await resetApp();
  });

  it('abre la app y, sin sesión, muestra el inicio de sesión', async () => {
    await expectLoginScreen();
  });
});
