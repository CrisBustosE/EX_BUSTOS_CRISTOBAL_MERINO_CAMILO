import { expect } from '@wdio/globals';

import { credentials } from '../config';
import { resetApp, restartApp } from '../helpers/app';
import { expectCalendarScreen, register, uniqueEmail } from '../helpers/auth';
import { deviceUtcOffset } from '../helpers/device';
import { deviceDay, eventCard, selectDay } from '../helpers/events';
import { byTestId } from '../helpers/selectors';
import { seedEvents } from '../helpers/supabase';

// Flujo 3 de docs/3_STACK.md §6.2: estados antes y después del inicio (criterio 8 de
// docs/1_BRIEF.md §8, reglas de docs/2_DOMAIN.md §5.1). Un evento de ayer (ya comenzó) y uno de
// mañana se crean directo en Supabase con la cuenta de la prueba: el formulario usa el selector
// de fecha nativo y no puede crear un evento en el pasado de forma fiable.
describe('Flujo 3 · Estado de asistencia', () => {
  const stamp = Date.now();
  const futureTitle = `E2E Futuro ${stamp}`;
  const pastTitle = `E2E Pasado ${stamp}`;
  const yesterday = deviceDay(-1);
  const tomorrow = deviceDay(1);

  /**
   * Vuelve del detalle al calendario. El calendario conserva el día y el mes elegidos, así que
   * la lista ya muestra ese día; no hay que volver a moverse de mes.
   */
  async function backToList() {
    await byTestId('event-back').click();
    await expectCalendarScreen();
  }

  before(async () => {
    const email = uniqueEmail();
    const password = credentials.password();
    await resetApp();
    await register(email, password);
    await expectCalendarScreen();

    const offset = deviceUtcOffset();
    await seedEvents(email, password, [
      {
        title: pastTitle,
        startsAt: `${yesterday.date}T12:00:00${offset}`,
        endsAt: `${yesterday.date}T13:00:00${offset}`,
      },
      {
        title: futureTitle,
        startsAt: `${tomorrow.date}T12:00:00${offset}`,
        endsAt: `${tomorrow.date}T13:00:00${offset}`,
      },
    ]);
    // La lista del mes ya se pidió al entrar: al reabrir la app se vuelve a pedir con los
    // eventos nuevos. La sesión se conserva.
    await restartApp();
    await expectCalendarScreen();
  });

  it('antes del inicio ofrece Sin respuesta, Asistiré y Cancelado', async () => {
    await selectDay(tomorrow);
    await eventCard(futureTitle).click();

    await expect(byTestId('status-option-pending')).toBeExisting();
    await expect(byTestId('status-option-going')).toBeExisting();
    await expect(byTestId('status-option-cancelled')).toBeExisting();
    await expect(byTestId('status-option-attended')).not.toBeExisting();
    await expect(byTestId('attendance-card')).not.toBeExisting();
  });

  it('elegir Asistiré se ve en la lista y se conserva al reabrir la app', async () => {
    await byTestId('status-option-going').click();
    await backToList();
    await expect(eventCard(futureTitle)).toHaveAttribute(
      'content-desc',
      expect.stringContaining('estado Asistiré'),
    );

    await restartApp();
    await expectCalendarScreen();
    await selectDay(tomorrow);
    await expect(eventCard(futureTitle)).toHaveAttribute(
      'content-desc',
      expect.stringContaining('estado Asistiré'),
    );
  });

  it('después del inicio pregunta ¿Asististe? y solo ofrece Asistí, No asistí y Cancelado', async () => {
    // Reabrir deja el calendario en hoy: desde ahí se calcula el cambio de mes hacia ayer.
    await restartApp();
    await expectCalendarScreen();
    await selectDay(yesterday);
    await eventCard(pastTitle).click();

    await expect(byTestId('attendance-card')).toBeDisplayed();
    await expect(byTestId('status-option-attended')).toBeExisting();
    await expect(byTestId('status-option-missed')).toBeExisting();
    await expect(byTestId('status-option-cancelled')).toBeExisting();
    await expect(byTestId('status-option-going')).not.toBeExisting();
  });

  it('responder Asistí cierra la pregunta y queda en la lista', async () => {
    await byTestId('attendance-attended').click();
    await byTestId('attendance-card').waitForExist({ reverse: true });
    await backToList();
    await expect(eventCard(pastTitle)).toHaveAttribute(
      'content-desc',
      expect.stringContaining('estado Asistí'),
    );
  });

  it('Cancelado se puede elegir siempre y queda en la lista', async () => {
    await eventCard(pastTitle).click();
    await byTestId('status-option-cancelled').click();
    await backToList();
    await expect(eventCard(pastTitle)).toHaveAttribute(
      'content-desc',
      expect.stringContaining('estado Cancelado'),
    );
  });
});
