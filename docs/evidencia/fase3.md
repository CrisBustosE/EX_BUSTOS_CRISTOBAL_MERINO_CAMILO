# Evidencia fase 3

Fecha: 2026-12-19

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


Test Suites: 6 passed, 6 total
Tests:       99 passed, 99 total
Snapshots:   0 total
Time:        17.542 s
Ran all test suites.
```

## Pruebas de dominio en varias zonas horarias
```
TZ=America/Santiago   Tests:       98 passed, 98 total
TZ=UTC                Tests:       98 passed, 98 total
TZ=Asia/Kolkata       Tests:       98 passed, 98 total
TZ=America/New_York   Tests:       98 passed, 98 total
```

Las pruebas de formato construyen las fechas en hora local, así que no dependen de la zona horaria del equipo. `isAllDay` se prueba también el día de cambio de horario de Chile (6 de septiembre de 2026, cuando el reloj salta de 00:00 a 01:00).
