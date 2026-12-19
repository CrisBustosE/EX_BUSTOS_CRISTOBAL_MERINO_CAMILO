import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { EventForm } from '@/components/events/EventForm';
import { strings } from '@/constants/strings';
import type { EventFormValues } from '@/domain/eventSchema';
import { OfflineError } from '@/services/events';
import { lightTheme } from '@/theme';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
  usePreventRemove: () => jest.fn(),
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: { open: jest.fn() },
}));
jest.mock('@/services/events', () => ({
  OfflineError: class OfflineError extends Error {},
}));

const initialValues: EventFormValues = {
  title: '',
  description: '',
  startsAt: new Date(2026, 11, 17, 9, 0),
  endsAt: new Date(2026, 11, 17, 10, 0),
  place: '',
  weatherLocation: null,
};

async function renderForm(
  onSubmit = jest.fn().mockResolvedValue(undefined),
  values: Partial<EventFormValues> = {},
) {
  await render(
    <PaperProvider theme={lightTheme}>
      <EventForm
        heading="Nuevo evento"
        initialValues={{ ...initialValues, ...values }}
        onSubmit={onSubmit}
      />
    </PaperProvider>,
  );
  return onSubmit;
}

beforeEach(() => jest.clearAllMocks());

describe('event form', () => {
  test('empty title shows its error and does not save', async () => {
    const onSubmit = await renderForm();
    await fireEvent.press(screen.getByTestId('event-save'));

    expect(await screen.findByText(strings.eventValidation.titleRequired)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('end not after start shows the error under the end field', async () => {
    const onSubmit = await renderForm(undefined, { endsAt: new Date(2026, 11, 17, 9, 0) });
    await fireEvent.changeText(screen.getByTestId('event-title'), 'Clase');
    await fireEvent.press(screen.getByTestId('event-save'));

    expect(await screen.findByText(strings.eventValidation.endsBeforeStart)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('saves the trimmed values and closes', async () => {
    const onSubmit = await renderForm();
    await fireEvent.changeText(screen.getByTestId('event-title'), '  Clase  ');
    await fireEvent.press(screen.getByTestId('event-save'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'Clase',
      description: null,
      place: null,
    });
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
  });

  test('offline failure keeps what was typed, warns and stays open', async () => {
    const onSubmit = await renderForm(jest.fn().mockRejectedValue(new OfflineError()));
    await fireEvent.changeText(screen.getByTestId('event-title'), 'Clase');
    await fireEvent.press(screen.getByTestId('event-save'));

    expect(await screen.findByText(strings.eventErrors.offlineSave)).toBeTruthy();
    expect(screen.getByTestId('event-title').props.value).toBe('Clase');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(mockBack).not.toHaveBeenCalled();
  });

  test('date and time buttons announce their value', async () => {
    await renderForm();

    expect(
      screen.getByLabelText('Fecha de inicio: jueves 17 de diciembre. Toca para cambiar'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Hora de término: 10:00. Toca para cambiar')).toBeTruthy();
  });
});
