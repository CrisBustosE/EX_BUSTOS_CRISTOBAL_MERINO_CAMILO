import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { DayEventList } from '@/components/events/DayEventList';
import { strings } from '@/constants/strings';
import type { EventSummary } from '@/domain/types';
import { lightTheme } from '@/theme';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const event: EventSummary = {
  id: 'e1',
  title: 'Clase de cálculo',
  startsAt: new Date(2026, 11, 17, 9, 0),
  endsAt: new Date(2026, 11, 17, 10, 30),
  place: 'Sala 204',
  status: 'attended',
};

async function renderList(props: Partial<React.ComponentProps<typeof DayEventList>> = {}) {
  await render(
    <PaperProvider theme={lightTheme}>
      <DayEventList
        day={new Date(2026, 11, 17)}
        events={[]}
        loading={false}
        failed={false}
        onRetry={jest.fn()}
        bottomPadding={88}
        {...props}
      />
    </PaperProvider>,
  );
}

describe('day event list', () => {
  test('empty day invites to create an event', async () => {
    await renderList();

    expect(screen.getByText(strings.calendar.empty)).toBeTruthy();
    expect(screen.getByText(strings.calendar.emptyHint)).toBeTruthy();
    expect(screen.getByText('Jueves 17 de diciembre')).toBeTruthy();
  });

  test('error shows retry instead of the empty message', async () => {
    await renderList({ failed: true });

    expect(screen.getByText(strings.calendar.loadError)).toBeTruthy();
    expect(screen.getByTestId('events-retry')).toBeTruthy();
    expect(screen.queryByText(strings.calendar.empty)).toBeNull();
  });

  test('card is one accessible element with title, hours, place and status', async () => {
    await renderList({ events: [event] });

    expect(
      screen.getByLabelText('Clase de cálculo, 09:00 a 10:30, Sala 204, estado Asistí'),
    ).toBeTruthy();
    expect(screen.getByText('09:00', { includeHiddenElements: true })).toBeTruthy();
  });
});
