import { expect } from '@wdio/globals';

import { credentials } from '../config';
import { resetApp } from '../helpers/app';
import { expectCalendarScreen, register, uniqueEmail } from '../helpers/auth';
import { createEvent, eventCard, saveEvent, selectDay, tomorrow } from '../helpers/events';
import { byTestId, byText } from '../helpers/selectors';

// Flujo 2 de docs/3_STACK.md §6.2 (criterios 3, 4 y 5 de docs/1_BRIEF.md §8). Cada corrida
// usa una cuenta nueva, así el calendario parte vacío. Los pasos dependen del anterior.
// La validación de término <= inicio se prueba con Jest (el selector de fecha es nativo).
describe('Flujo 2 · Crear, editar y eliminar un evento', () => {
  const title = `E2E Clase ${Date.now()}`;
  const editedTitle = `${title} editado`;

  before(async () => {
    await resetApp();
    await register(uniqueEmail(), credentials.password());
    await expectCalendarScreen();
    await selectDay(tomorrow());
  });

  it('sin título no guarda y muestra el error del campo', async () => {
    await byTestId('fab-new-event').click();
    await saveEvent();
    await expect(byText('Escribe un título.')).toBeDisplayed();
    await byTestId('event-form-close').click();
    await expectCalendarScreen();
  });

  it('crea un evento y aparece en la lista del día', async () => {
    await createEvent(title, 'Sala 204');
    await expect(eventCard(title)).toHaveAttribute(
      'content-desc',
      expect.stringContaining('09:00'),
    );
  });

  it('abre el detalle con los datos guardados', async () => {
    await eventCard(title).click();
    await expect(byTestId('event-detail-title')).toHaveText(title);
    await expect(byTestId('event-detail-place')).toHaveText('Sala 204');
  });

  it('edita el título y el detalle muestra el cambio', async () => {
    await byTestId('event-edit').click();
    await byTestId('event-title').setValue(editedTitle);
    await saveEvent();
    await expect(byText('Cambios guardados')).toBeDisplayed();
    await expect(byTestId('event-detail-title')).toHaveText(editedTitle);
  });

  it('cancelar en el diálogo no elimina el evento', async () => {
    await byTestId('event-delete').click();
    await byTestId('delete-cancel').click();
    await byTestId('delete-cancel').waitForExist({ reverse: true });
    await expect(byTestId('event-detail-title')).toHaveText(editedTitle);
  });

  it('confirmar elimina el evento y vuelve a la lista sin él', async () => {
    await byTestId('event-delete').click();
    await byTestId('delete-confirm').click();
    await expect(byText('Evento eliminado')).toBeDisplayed();
    await expectCalendarScreen();
    await expect(eventCard(editedTitle)).not.toBeExisting();
  });
});
