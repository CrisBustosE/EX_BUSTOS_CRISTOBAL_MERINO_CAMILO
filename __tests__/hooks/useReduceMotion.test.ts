import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { useReduceMotion } from '@/hooks/useReduceMotion';

describe('useReduceMotion', () => {
  let emit: (value: boolean) => void = () => undefined;
  const remove = jest.fn();

  beforeEach(() => {
    remove.mockClear();
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      _event: string,
      handler: (value: boolean) => void,
    ) => {
      emit = handler;
      return { remove };
    }) as unknown as typeof AccessibilityInfo.addEventListener);
  });
  afterEach(() => jest.restoreAllMocks());

  it('refleja el ajuste del sistema al montar', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const { result } = await renderHook(() => useReduceMotion());
    await act(async () => undefined);
    expect(result.current).toBe(true);
  });

  it('se actualiza si el usuario cambia el ajuste con la app abierta', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    const { result } = await renderHook(() => useReduceMotion());
    await act(async () => undefined);
    expect(result.current).toBe(false);

    await act(async () => emit(true));
    expect(result.current).toBe(true);
  });

  it('deja de escuchar al desmontar', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    const { unmount } = await renderHook(() => useReduceMotion());
    await unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
