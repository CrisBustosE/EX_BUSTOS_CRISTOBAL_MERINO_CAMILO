import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { StatusSection } from '@/components/events/StatusSection';
import type { EventStatus } from '@/domain/types';
import { lightTheme } from '@/theme';

const startsAt = new Date('2026-12-20T13:00:00Z');
const before = new Date('2026-12-20T12:00:00Z');
const after = new Date('2026-12-20T14:00:00Z');

async function renderSection(status: EventStatus, now: Date, onSelect = jest.fn()) {
  const ui = (n: Date) => (
    <PaperProvider theme={lightTheme}>
      <StatusSection event={{ startsAt, status }} now={n} onSelect={onSelect} />
    </PaperProvider>
  );
  const view = await render(ui(now));
  return { onSelect, rerender: (n: Date) => view.rerender(ui(n)) };
}

describe('StatusSection', () => {
  it('antes del inicio ofrece Sin respuesta, Asistiré y Cancelado, sin tarjeta', async () => {
    await renderSection('pending', before);
    expect(screen.getByTestId('status-option-pending')).toBeTruthy();
    expect(screen.getByTestId('status-option-going')).toBeTruthy();
    expect(screen.getByTestId('status-option-cancelled')).toBeTruthy();
    expect(screen.queryByTestId('status-option-attended')).toBeNull();
    expect(screen.queryByTestId('attendance-card')).toBeNull();
  });

  it('al pasar el inicio cambia a Asistí, No asistí y Cancelado y pregunta "¿Asististe?"', async () => {
    const { rerender } = await renderSection('going', before);
    await rerender(after);
    expect(screen.getByTestId('status-option-attended')).toBeTruthy();
    expect(screen.getByTestId('status-option-missed')).toBeTruthy();
    expect(screen.queryByTestId('status-option-going')).toBeNull();
    expect(screen.getByTestId('attendance-card')).toBeTruthy();
  });

  it('la tarjeta responde con attended o missed', async () => {
    const { onSelect } = await renderSection('pending', after);
    await fireEvent.press(screen.getByTestId('attendance-attended'));
    await fireEvent.press(screen.getByTestId('attendance-missed'));
    expect(onSelect.mock.calls).toEqual([['attended'], ['missed']]);
  });

  it('no pregunta si ya respondió o canceló', async () => {
    await renderSection('attended', after);
    expect(screen.queryByTestId('attendance-card')).toBeNull();
    await renderSection('cancelled', after);
    expect(screen.queryByTestId('attendance-card')).toBeNull();
  });
});
