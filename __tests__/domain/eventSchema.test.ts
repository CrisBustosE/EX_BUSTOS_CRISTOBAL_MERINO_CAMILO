import { strings } from '@/constants/strings';
import { validateEventForm, type EventFormValues } from '@/domain/eventSchema';

const messages = strings.eventValidation;

function values(overrides: Partial<EventFormValues> = {}): EventFormValues {
  return {
    title: 'Clase de cálculo',
    description: '',
    startsAt: new Date('2026-12-17T12:00:00Z'),
    endsAt: new Date('2026-12-17T13:30:00Z'),
    place: '',
    weatherLocation: null,
    ...overrides,
  };
}

describe('validateEventForm', () => {
  it('acepta un evento válido y normaliza los textos vacíos a null', () => {
    const result = validateEventForm(values({ title: '  Clase  ', description: '   ' }));
    expect(result).toEqual({
      success: true,
      data: {
        title: 'Clase',
        description: null,
        startsAt: new Date('2026-12-17T12:00:00Z'),
        endsAt: new Date('2026-12-17T13:30:00Z'),
        place: null,
        weatherLocation: null,
      },
    });
  });

  it('recorta descripción y lugar con contenido', () => {
    const result = validateEventForm(values({ description: ' Repasar ', place: ' Sala 204 ' }));
    expect(result.success && result.data.description).toBe('Repasar');
    expect(result.success && result.data.place).toBe('Sala 204');
  });

  it('rechaza un título vacío o solo con espacios', () => {
    expect(validateEventForm(values({ title: '   ' }))).toEqual({
      success: false,
      errors: { title: messages.titleRequired },
    });
  });

  it('acepta 100 caracteres de título y rechaza 101', () => {
    expect(validateEventForm(values({ title: 'a'.repeat(100) })).success).toBe(true);
    expect(validateEventForm(values({ title: 'a'.repeat(101) }))).toEqual({
      success: false,
      errors: { title: messages.titleTooLong },
    });
  });

  it('cuenta el largo del título después de recortar', () => {
    expect(validateEventForm(values({ title: ` ${'a'.repeat(100)} ` })).success).toBe(true);
  });

  it('acepta 1000 caracteres de descripción y rechaza 1001', () => {
    expect(validateEventForm(values({ description: 'a'.repeat(1000) })).success).toBe(true);
    expect(validateEventForm(values({ description: 'a'.repeat(1001) }))).toEqual({
      success: false,
      errors: { description: messages.descriptionTooLong },
    });
  });

  it('acepta 200 caracteres de lugar y rechaza 201', () => {
    expect(validateEventForm(values({ place: 'a'.repeat(200) })).success).toBe(true);
    expect(validateEventForm(values({ place: 'a'.repeat(201) }))).toEqual({
      success: false,
      errors: { place: messages.placeTooLong },
    });
  });

  it('rechaza un término igual al inicio', () => {
    const startsAt = new Date('2026-12-17T12:00:00Z');
    expect(validateEventForm(values({ startsAt, endsAt: new Date(startsAt.getTime()) }))).toEqual({
      success: false,
      errors: { endsAt: messages.endsBeforeStart },
    });
  });

  it('rechaza un término anterior al inicio', () => {
    const result = validateEventForm(
      values({
        startsAt: new Date('2026-12-17T12:00:00Z'),
        endsAt: new Date('2026-12-17T11:00:00Z'),
      }),
    );
    expect(result).toEqual({ success: false, errors: { endsAt: messages.endsBeforeStart } });
  });

  it('muestra a la vez el error del título y el de las fechas', () => {
    const startsAt = new Date('2026-12-17T12:00:00Z');
    expect(validateEventForm(values({ title: '', startsAt, endsAt: startsAt }))).toEqual({
      success: false,
      errors: { title: messages.titleRequired, endsAt: messages.endsBeforeStart },
    });
  });

  it('acepta una ubicación completa y recorta su nombre', () => {
    const result = validateEventForm(
      values({
        weatherLocation: { name: ' Coquimbo, Chile ', latitude: -29.95, longitude: -71.34 },
      }),
    );
    expect(result.success && result.data.weatherLocation).toEqual({
      name: 'Coquimbo, Chile',
      latitude: -29.95,
      longitude: -71.34,
    });
  });

  it('rechaza una ubicación sin nombre', () => {
    const result = validateEventForm(
      values({ weatherLocation: { name: ' ', latitude: -29.95, longitude: -71.34 } }),
    );
    expect(result).toEqual({
      success: false,
      errors: { weatherLocation: messages.locationIncomplete },
    });
  });

  it('rechaza coordenadas fuera de rango', () => {
    expect(
      validateEventForm(values({ weatherLocation: { name: 'X', latitude: 91, longitude: 0 } }))
        .success,
    ).toBe(false);
    expect(
      validateEventForm(values({ weatherLocation: { name: 'X', latitude: 0, longitude: -181 } }))
        .success,
    ).toBe(false);
  });
});
