# Evidencia fase 1

Fecha: 2026-12-19

## npx supabase db push --dry-run --remote
```
Target: project EX_BUSTOS_CRISTOBAL_MERINO_CAMILO (mfbqvvntuvglvecficev) · production
Initialising login role...
DRY RUN: migrations will *not* be pushed to the database.
Would push these migrations:
 • 20261219120000_restrict_rls_auto_enable.sql
{"upToDate":false,"dryRun":true,"migrations":["20261219120000_restrict_rls_auto_enable.sql"],"seeds":[],"roles":[],"message":"Finished supabase db push.","target":{"kind":"linked","project_ref":"mfbqvvntuvglvecficev","project_name":"EX_BUSTOS_CRISTOBAL_MERINO_CAMILO","environment":"production"}}
```

## npx supabase db push --remote --yes
```
Target: project EX_BUSTOS_CRISTOBAL_MERINO_CAMILO (mfbqvvntuvglvecficev) · production
Initialising login role...
Confirmed by --yes: Apply 1 migration on project EX_BUSTOS_CRISTOBAL_MERINO_CAMILO (mfbqvvntuvglvecficev) · production
Applying migration 20261219120000_restrict_rls_auto_enable.sql...
{"upToDate":false,"dryRun":false,"migrations":["20261219120000_restrict_rls_auto_enable.sql"],"seeds":[],"roles":[],"message":"Finished supabase db push.","target":{"kind":"linked","project_ref":"mfbqvvntuvglvecficev","project_name":"EX_BUSTOS_CRISTOBAL_MERINO_CAMILO","environment":"production"}}
```

## npm run test:rls
```

> asisto@1.0.0 test:rls
> jest -c jest.rls.config.js

Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        5.132 s
Ran all test suites.
```

## Security Advisor

Sin alertas en public.events. rls_auto_enable(): corregido con la migración 20261219120000. Leaked Password Protection: aceptado, solo disponible en el plan Pro (proyecto en plan Free).
