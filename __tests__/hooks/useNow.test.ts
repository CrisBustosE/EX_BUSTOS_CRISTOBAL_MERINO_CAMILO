import { act, renderHook } from '@testing-library/react-native';

import { useNow } from '@/hooks/useNow';

describe('useNow', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-20T12:00:00Z'));
  });
  afterEach(() => jest.useRealTimers());

  it('se refresca exactamente al llegar a target', async () => {
    const target = new Date('2026-12-20T13:00:00Z');
    const { result } = await renderHook(() => useNow(target));
    expect(result.current.getTime()).toBeLessThan(target.getTime());

    await act(() => jest.advanceTimersByTime(60 * 60 * 1000 - 1));
    expect(result.current.getTime()).toBeLessThan(target.getTime());

    await act(() => jest.advanceTimersByTime(1));
    expect(result.current.getTime()).toBeGreaterThanOrEqual(target.getTime());
  });

  it('con un target lejano no se dispara antes de tiempo (límite de setTimeout)', async () => {
    const target = new Date('2027-12-20T12:00:00Z');
    const spy = jest.spyOn(globalThis, 'setTimeout');
    await renderHook(() => useNow(target));

    // Con un retardo > 2^31 - 1 ms setTimeout se dispara al instante; el hook debe acotarlo.
    expect(spy).toHaveBeenCalledWith(expect.any(Function), 2 ** 31 - 1);
    spy.mockRestore();
  });

  it('con un target ya pasado no cambia la hora', async () => {
    const { result } = await renderHook(() => useNow(new Date('2026-12-20T11:00:00Z')));
    const first = result.current;
    await act(() => jest.advanceTimersByTime(60 * 60 * 1000));
    expect(result.current).toBe(first);
  });

  it('cancela el temporizador al desmontar', async () => {
    const setSpy = jest.spyOn(globalThis, 'setTimeout');
    const clearSpy = jest.spyOn(globalThis, 'clearTimeout');
    const { unmount } = await renderHook(() => useNow(new Date('2026-12-20T13:00:00Z')));
    const index = setSpy.mock.calls.findIndex(([, delay]) => delay === 60 * 60 * 1000);
    const timer = setSpy.mock.results[index]?.value;
    expect(index).toBeGreaterThanOrEqual(0);

    await unmount();
    expect(clearSpy).toHaveBeenCalledWith(timer);
    setSpy.mockRestore();
    clearSpy.mockRestore();
  });
});
