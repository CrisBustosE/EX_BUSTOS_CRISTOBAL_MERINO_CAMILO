import { startOfDay } from 'date-fns';

import {
  formatDayHeading,
  formatEventRange,
  formatLongDate,
  formatRailTime,
  formatShortDate,
  formatTime,
  isAllDay,
} from '@/domain/dateFormat';

// Las fechas se construyen en hora local para que las pruebas no dependan de la zona
// horaria de quien las corre (los formatos también usan la hora local).
const local = (month: number, day: number, hour = 0, minute = 0) =>
  new Date(2026, month - 1, day, hour, minute);

describe('formatos básicos', () => {
  it('hora en 24 h con dos dígitos', () => {
    expect(formatTime(local(12, 17, 9, 0))).toBe('09:00');
    expect(formatTime(local(12, 17, 18, 30))).toBe('18:30');
    expect(formatTime(local(12, 17, 0, 5))).toBe('00:05');
  });

  it('fecha corta con mayúscula inicial', () => {
    expect(formatShortDate(local(12, 17))).toBe('Jue 17 dic');
    expect(formatShortDate(local(12, 19))).toBe('Sáb 19 dic');
  });

  it('fecha larga en minúsculas y encabezado del día', () => {
    expect(formatLongDate(local(12, 17))).toBe('jueves 17 de diciembre');
    expect(formatDayHeading(local(12, 17))).toBe('Jueves 17 de diciembre');
  });
});

describe('isAllDay', () => {
  it('evento de 00:00 a 00:00 del día siguiente', () => {
    expect(isAllDay({ startsAt: local(12, 17), endsAt: local(12, 18) })).toBe(true);
  });

  it('no lo es si empieza a otra hora, aunque dure 24 h', () => {
    expect(isAllDay({ startsAt: local(12, 17, 9), endsAt: local(12, 18, 9) })).toBe(false);
  });

  it('funciona el día de cambio de horario (23 o 25 h)', () => {
    // 6 de septiembre de 2026: en Chile el reloj salta de 00:00 a 01:00.
    const startsAt = startOfDay(local(9, 6, 12));
    const endsAt = startOfDay(local(9, 7, 12));
    expect(isAllDay({ startsAt, endsAt })).toBe(true);
  });

  it('no lo es si dura dos días completos', () => {
    expect(isAllDay({ startsAt: local(12, 17), endsAt: local(12, 19) })).toBe(false);
  });
});

describe('formatRailTime', () => {
  it('muestra la hora de inicio', () => {
    expect(formatRailTime({ startsAt: local(12, 17, 9), endsAt: local(12, 17, 10, 30) })).toBe(
      '09:00',
    );
  });

  it('muestra "Todo el día" en un evento de día completo', () => {
    expect(formatRailTime({ startsAt: local(12, 17), endsAt: local(12, 18) })).toBe('Todo el día');
  });
});

describe('formatEventRange', () => {
  it('mismo día', () => {
    expect(formatEventRange({ startsAt: local(12, 17, 9), endsAt: local(12, 17, 10, 30) })).toBe(
      'Jue 17 dic · 09:00–10:30',
    );
  });

  it('varios días', () => {
    expect(formatEventRange({ startsAt: local(12, 17, 9), endsAt: local(12, 19, 18) })).toBe(
      'Jue 17 dic, 09:00 – Sáb 19 dic, 18:00',
    );
  });

  it('día completo', () => {
    expect(formatEventRange({ startsAt: local(12, 17), endsAt: local(12, 18) })).toBe(
      'Jue 17 dic · Todo el día',
    );
  });

  it('un evento que termina a medianoche del día siguiente cuenta como de varios días', () => {
    expect(formatEventRange({ startsAt: local(12, 17, 22), endsAt: local(12, 18) })).toBe(
      'Jue 17 dic, 22:00 – Vie 18 dic, 00:00',
    );
  });
});
