import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { LocationSearchModal, SEARCH_DEBOUNCE_MS } from '@/components/weather/LocationSearchModal';
import { strings } from '@/constants/strings';
import { searchPlaces } from '@/services/openMeteo';
import { lightTheme } from '@/theme';

// Con temporizadores simulados y un Modal, la primera corrida en una máquina cargada
// (por ejemplo, con el emulador encendido) supera los 5 s por defecto de Jest.
jest.setTimeout(20_000);

jest.mock('@/services/openMeteo', () => ({ searchPlaces: jest.fn() }));

const search = jest.mocked(searchPlaces);
const texts = strings.locationSearch;

const results = [
  { name: 'Coquimbo', admin1: 'Coquimbo', country: 'Chile', latitude: -29.95, longitude: -71.34 },
  { name: 'Coquimbo', admin1: null, country: 'Perú', latitude: -12.1, longitude: -77.0 },
];

async function renderSearch() {
  const onSelect = jest.fn();
  const onClose = jest.fn();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <PaperProvider theme={lightTheme}>
        <LocationSearchModal onSelect={onSelect} onClose={onClose} />
      </PaperProvider>
    </QueryClientProvider>,
  );
  return { onSelect, onClose };
}

// TanStack Query avisa de los resultados con un setTimeout(0): también hay que avanzarlo.
async function flush(ms = 0) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(10);
  });
}

async function type(text: string) {
  await fireEvent.changeText(screen.getByTestId('location-search-input'), text);
  await flush(SEARCH_DEBOUNCE_MS);
}

beforeEach(() => {
  jest.useFakeTimers();
  search.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('LocationSearchModal', () => {
  it('con menos de 2 letras pide escribir más y no busca', async () => {
    await renderSearch();
    expect(screen.getByText(texts.tooShort)).toBeTruthy();

    await type('C');
    expect(screen.getByText(texts.tooShort)).toBeTruthy();
    expect(search).not.toHaveBeenCalled();
  });

  it('espera 400 ms desde la última tecla antes de buscar', async () => {
    search.mockResolvedValue(results);
    await renderSearch();

    await fireEvent.changeText(screen.getByTestId('location-search-input'), 'Coq');
    await act(async () => {
      await jest.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 100);
    });
    await fireEvent.changeText(screen.getByTestId('location-search-input'), 'Coquimbo');
    expect(screen.getByText(texts.loading)).toBeTruthy();
    expect(search).not.toHaveBeenCalled();

    await flush(SEARCH_DEBOUNCE_MS);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search.mock.calls[0][0]).toBe('Coquimbo');
  });

  it('muestra los resultados con región y país, y al elegir uno lo asigna y cierra', async () => {
    search.mockResolvedValue(results);
    const { onSelect, onClose } = await renderSearch();

    await type('Coquimbo');

    expect(screen.getByText('2 resultados')).toBeTruthy();
    expect(screen.getByText('Coquimbo, Chile')).toBeTruthy();
    expect(screen.getByText('Perú')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('location-result-0'));
    expect(onSelect).toHaveBeenCalledWith({
      name: 'Coquimbo, Coquimbo, Chile',
      latitude: -29.95,
      longitude: -71.34,
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('sin resultados muestra el texto buscado', async () => {
    search.mockResolvedValue([]);
    await renderSearch();

    await type('Zzzz');

    expect(screen.getByText('No encontramos «Zzzz». Prueba con otro nombre.')).toBeTruthy();
  });

  it('si falla muestra el error y Reintentar vuelve a buscar', async () => {
    search.mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce(results);
    await renderSearch();

    await type('Coquimbo');
    expect(screen.getByText(texts.error)).toBeTruthy();

    await fireEvent.press(screen.getByTestId('location-search-retry'));
    await flush();
    expect(screen.getByText('2 resultados')).toBeTruthy();
    expect(search).toHaveBeenCalledTimes(2);
  });

  it('Atrás cierra la búsqueda', async () => {
    const { onClose } = await renderSearch();
    await fireEvent.press(screen.getByTestId('location-search-back'));
    expect(onClose).toHaveBeenCalled();
  });
});
