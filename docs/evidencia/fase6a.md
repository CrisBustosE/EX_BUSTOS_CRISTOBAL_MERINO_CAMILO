# Evidencia fase 6a (pronóstico)

Fecha: 2026-12-19

Parte 6a de la fase 6: cliente de Open-Meteo, caché persistente, `useForecast` y `WeatherSection`. La ubicación (GPS, búsqueda y chip) va en la parte 6b, junto con el formulario de la fase 4.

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


Test Suites: 10 passed, 10 total
Tests:       133 passed, 133 total
Snapshots:   0 total
Time:        11.313 s, estimated 13 s
Ran all test suites.
```

## Sin petición a Open-Meteo a más de 7 días

Prueba `useForecast: estados sin petición a la API › too_far: un evento a más de 7 días no genera ninguna petición` (`__tests__/hooks/useForecast.test.tsx`): `fetchForecast` no se llama. Lo mismo para `no_location`, `started`, `offline` y caché vigente.
