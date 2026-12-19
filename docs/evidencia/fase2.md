# Evidencia fase 2

Fecha: 2026-12-19

## Verificación estática y Jest
- `npm run typecheck`: sin errores.
- `npm run lint`: sin errores ni advertencias.
- `npm test`: 2 suites, 8 pruebas en verde (`AuthForm.test.tsx`: campos vacíos, email inválido, email recortado, credenciales inválidas, sin conexión, contraseña corta y confirmación distinta, email ya registrado).

## Development build en emulador (Pixel_8, Android)
Con `.env` real y el usuario de prueba A de `.env.test`:

| Flujo | Resultado | Captura |
|---|---|---|
| Enviar login vacío | Errores "Escribe tu email." y "Escribe tu contraseña." junto a cada campo | `docs/img/fase2-login-errores.png` |
| Contraseña incorrecta | Snackbar "Email o contraseña incorrectos." | `docs/img/fase2-credenciales-invalidas.png` |
| Wi-Fi y datos apagados (`svc`) | Snackbar "Sin conexión. Revisa tu internet e inténtalo de nuevo." | `docs/img/fase2-sin-conexion.png` |
| Login correcto | Navega al calendario; tras `force-stop` y reabrir sigue con sesión | — |
| Menú ⋮ → Cerrar sesión | Diálogo "¿Cerrar sesión?"; al confirmar vuelve al login | `docs/img/fase2-cerrar-sesion.png` |
| Registro con email desechable (`asisto.prueba.<timestamp>@example.com`) | Crea la cuenta y entra directo al calendario (sin confirmación de email) | `docs/img/fase2-registro-exitoso.png` |
| Registrar de nuevo el mismo email | Snackbar "Ese email ya tiene una cuenta. Inicia sesión." | `docs/img/fase2-email-duplicado.png` |
| "Crear una cuenta" | Abre Crear cuenta con "Confirmar contraseña" | `docs/img/fase2-crear-cuenta.png` |

No verificado en el emulador: tema oscuro y TalkBack.

La cuenta desechable creada en la prueba se elimina a mano desde el panel de Supabase (Authentication > Users).
