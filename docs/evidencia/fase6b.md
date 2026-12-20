# Evidencia fase 6b (ubicación)

Fecha: 2026-12-20

Parte 6b de la fase 6: "Usar mi ubicación actual" (Dialog de permiso, GPS y geocodificador del sistema), "Buscar comuna o ciudad" (debounce de 400 ms, mínimo 2 caracteres) y chip con opción de quitarla. La sección de clima queda integrada en el detalle del evento.

## npm run typecheck
```

> asisto@1.0.0 typecheck
> tsc --noEmit

```

## npm run lint
```

> asisto@1.0.0 lint
> eslint .

```

## npm run format
```

> asisto@1.0.0 format
> prettier --check .

Checking formatting...
All matched files use Prettier code style!
```

## npm test
```

> asisto@1.0.0 test
> jest


Test Suites: 19 passed, 19 total
Tests:       188 passed, 188 total
Snapshots:   0 total
Time:        18.695 s
Ran all test suites.
```

## Casos cubiertos por Jest

- Permiso concedido, sin conceder (Dialog previo y luego diálogo del sistema), "Ahora no", negado en el sistema (aviso con "Ajustes") y bloqueado (aviso sin diálogo): `__tests__/components/WeatherLocationField.test.tsx`.
- Ubicación del dispositivo apagada, GPS con error y GPS sin respuesta en 15 s; geocodificador sin respuesta (nombre con coordenadas): `__tests__/services/deviceLocation.test.ts`.
- Búsqueda: menos de 2 letras, espera de 400 ms, resultados, sin resultados, error con "Reintentar" y Atrás: `__tests__/components/LocationSearchModal.test.tsx`.
- Formulario: guarda la ubicación elegida, la conserva al editar y quitarla guarda `null`: `__tests__/components/EventFormLocation.test.tsx`.

Pendiente para la verificación en el emulador: el flujo E2E 5 (ubicación por búsqueda y clima) y el 6 (permiso denegado con el diálogo real del sistema).
