# AGENTS.md · Asisto

Guía para cualquier agente que continúe el desarrollo de **Asisto**, una app Android (React Native + Expo + TypeScript) para gestionar eventos personales, registrar asistencia, sincronizar con el calendario del dispositivo y ver el clima de cada evento.

Este archivo y `docs/` son la referencia de este proyecto; prevalecen sobre cualquier `BRIEF.md` o `STACK.md` de carpetas superiores.

## 1. Lectura obligatoria antes de cualquier tarea

En este orden:

1. `docs/1_BRIEF.md`: qué se construye, alcance, fuera de alcance y criterios de aceptación.
2. `docs/2_DOMAIN.md`: modelo de dominio, reglas de negocio, esquema de Supabase y almacenamiento local.
3. `docs/3_STACK.md`: tecnologías, estructura, convenciones, pruebas, scripts y definición de terminado.
4. `docs/4_DESIGN.md`: tema, colores, tipografía, pantallas, textos y checklist de accesibilidad.
5. `docs/5_MVP.md`: plan por fases y **registro de avance** (casillas).

Requerimientos originales del curso: `docs/requerimientos/Examen.pdf` y `docs/requerimientos/Rubrica.pdf`. **No se versionan** (`docs/requerimientos/` está en `.gitignore`): solo existen en la copia local, así que solo un agente local puede leerlos. Lo necesario de ellos ya está en `docs/` (alcance en `1_BRIEF.md`, rúbrica en `5_MVP.md` §6, formato de entrega en la fase 11). Las tecnologías que piden esos PDF (Ionic, Capacitor) **no aplican**; manda `3_STACK.md`.

## 2. Estado y siguiente paso

- Desarrollo terminado: las fases 0–7, 9 y 11 están completas, salvo la entrega en la plataforma del curso. El APK final está publicado en el Release `v1.0.0`.
- Quedan sin marcar dos puntos de la fase 8 (checklist de accesibilidad y Accessibility Scanner sin advertencias; los límites están en el `README.md` §5.3). La fase 10 (recordatorios, opcional) no se implementó.
- Si cambia el código de la app, hay que repetir la verificación final y generar otro APK (`docs/evidencia/fase9.md`).
- El repositorio vive en `C:\dev\asisto` (ruta corta por el límite de 260 caracteres de Windows, `3_STACK.md` §3.7), con `docs/` y este `AGENTS.md` en la raíz. Git ya está inicializado con la rama `main`.
- Para saber dónde va el proyecto, revisar las casillas de `docs/5_MVP.md`; al terminar una tarea, marcarla.
- La división del trabajo, las fechas y los responsables están en `docs/5_MVP.md` §2; antes de empezar una tarea, comprobar que corresponde a tu responsable.

## 3. Reglas de trabajo

- **Sin commit ni push** sin confirmación explícita del usuario. Flujo de ramas y PR en §10.
- **No modificar `docs/`** salvo que el usuario lo pida. Excepción: las casillas de `docs/5_MVP.md` se marcan en el mismo PR que completa la tarea. Si una tarea revela una contradicción o un hueco en los documentos, avisar al usuario con la propuesta en vez de decidir en silencio. Si se cambia un documento, revisar que los demás sigan siendo coherentes.
- Seguir el orden de fases de `docs/5_MVP.md`; la fase 10 (recordatorios) solo si 0–9 están terminadas.
- Antes de usar una API de una librería, consultar su documentación actual (Context7) en vez de confiar en la memoria.
- Ante dudas de alcance o de diseño que los documentos no respondan, preguntar al usuario.

## 4. Fuentes de verdad por tema

| Tema | Documento |
|------|-----------|
| Qué hace la app, criterios de aceptación | `1_BRIEF.md` §4, §8 |
| Campos, validaciones, estados, reglas | `2_DOMAIN.md` §3–§6 |
| Tabla `events`, `check`, RLS | `2_DOMAIN.md` §7.1 |
| Claves de AsyncStorage | `2_DOMAIN.md` §7.2 |
| Librerías, carpetas, scripts | `3_STACK.md` §1, §4, §7 |
| Pruebas y método E2E | `3_STACK.md` §6 |
| Colores (roles del tema) | `4_DESIGN.md` §2 |
| Pantallas y textos exactos | `4_DESIGN.md` §7, §8 |
| Accesibilidad | `4_DESIGN.md` §9 |

## 5. Convenciones imprescindibles

- **Idioma**: código, identificadores, archivos, tablas, columnas, claves y commits en **inglés** (Conventional Commits, ver §10); textos de la UI y documentación en **español**.
- Textos de la UI solo en `constants/strings.ts`, copiados tal cual de `4_DESIGN.md`.
- TypeScript `strict`, sin `any`. Tipos de dominio en `domain/`; reglas como funciones puras sin React.
- La UI nunca llama a Supabase, Open-Meteo ni APIs nativas directamente: siempre vía `services/` y `hooks/`.
- UI con componentes de **React Native Paper** (tema MD3 de `theme/`); colores siempre por rol del tema, nunca hex sueltos en componentes.
- Todo elemento interactivo con `testID` y `accessibilityLabel` en español (en campos editables, `hint` con `AppTextInput`; ver `docs/4_DESIGN.md` §9).
- Horas en formato 24 h (`HH:mm`). Instantes en UTC en datos; hora local en pantalla.
- Columnas `snake_case` ↔ campos `camelCase`, mapeados en `services/`.
- Nombres de estado: `pending`, `going`, `attended`, `missed`, `cancelled`.

### Comentarios en el código

- **Idioma**: identificadores en inglés, comentarios en español.
- Comentar el **porqué**, no el qué; no repetir lo que ya dice el código.
- Documentar con JSDoc (`/** */`) cada función, hook, servicio y componente exportado: propósito, parámetros no obvios y qué devuelve.
- En reglas de negocio (p. ej. `allowedStatuses`, estados del clima, `CalendarLink`), referenciar el documento: "Ver docs/2_DOMAIN.md §6.x".
- Donde se aplique un patrón de diseño o una decisión de seguridad (RLS, caché, validación Zod, capa de servicios), indicar brevemente cuál patrón es y por qué.
- Los TODO llevan el formato `TODO(fase N): ...` y no se dejan en el código entregado.
- Sin código comentado ni comentarios obsoletos: si cambia el código, se actualiza su comentario.
- Aplica desde la fase 1; en archivos existentes, solo cuando se modifiquen.

## 6. Seguridad

- En la app solo la **anon/publishable key** (`EXPO_PUBLIC_SUPABASE_ANON_KEY`). Las variables `EXPO_PUBLIC_` quedan dentro del APK y son públicas; la protección real de los datos es **RLS**.
- Nunca usar ni guardar la `service_role` key en el repositorio ni en la app.
- `.env` y `.env.test` no se versionan; `.env.example` sí.
- El servidor MCP de Supabase de este entorno es **solo lectura**: sirve para inspeccionar tablas, advisors y logs. Los cambios de esquema van como migraciones en `supabase/migrations/` aplicadas con Supabase CLI.
- Toda política RLS usa `(select auth.uid()) = user_id`.

## 7. Comandos

| Acción | Comando |
|--------|---------|
| Generar `android/` | `npx expo prebuild` |
| Development build en emulador | `npx expo run:android` |
| Servidor de desarrollo | `npm start` |
| APK release | `cd android && gradlew assembleRelease` (en PowerShell: `.\gradlew`) |
| Tipos | `npm run typecheck` |
| Lint | `npm run lint` |
| Pruebas unitarias y de componentes | `npm test` |
| Pruebas de RLS (contra Supabase, usa `.env.test`) | `npm run test:rls` |
| Tipos de la base de datos | `npm run db:types` |
| E2E | desde `e2e/`, con sus propios scripts |

No se usa Expo Go ni EAS Build.

## 8. Verificación antes de dar algo por terminado

1. `typecheck`, `lint` y `test` en verde; `test:rls` si se tocó la base de datos.
2. Cumple la definición de terminado de `3_STACK.md` §8 y su criterio en `1_BRIEF.md` §8.
3. Pantallas nuevas revisadas con la checklist de `4_DESIGN.md` §9, en tema claro y oscuro.
4. Probado en el development build sobre emulador Android, incluidos los estados de carga, error y sin conexión.
5. Casillas de `docs/5_MVP.md` actualizadas.
6. Informar al usuario qué se verificó y con qué resultado; no afirmar nada que no se haya ejecutado.

## 9. Reglas de las pruebas E2E (Appium)

- Antes de cada serie de corridas: desinstalar la app, instalar el APK y verificar el sha256 del APK instalado (`pm path` + `adb pull` + `sha256`) antes y después.
- Arranque en frío del emulador (`-no-snapshot-load`) antes de las corridas finales.
- Logs con nombre único (`fecha-hora-emulador-N`); **nunca borrar logs con comodines**.
- `pm revoke` solo en el setup, antes de abrir la app; "permiso denegado" se prueba con el diálogo real del sistema.

## 10. Flujo de Git y reporte

- Una rama por fase o tarea desde `main`; PR contra `main`.
- **Idioma en Git**: todo en **inglés**: mensajes de commit y títulos de PR con prefijo Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), nombres de rama y título del merge commit (el que genera GitHub, `Merge pull request #N from …`). **Solo el cuerpo** de la descripción del PR y del merge commit va en **español**, con la explicación del cambio. Nunca mezclar idiomas en una misma línea.
- El agente **nunca fusiona PR** ni hace `push --force` a ramas compartidas; los fusionan las personas, con merge commit (no squash).
- No usar `git clean`, `git stash` ni `git checkout` sobre archivos sin seguimiento (evidencias, capturas, logs).
- Salidas de máximo 40 líneas; lo largo va a un archivo con ruta y resumen.
- Un solo build de Gradle a la vez.
- Toda cifra que vaya al README o al informe sale de una salida real guardada como evidencia; nada de memoria ni estimaciones.
- Evidencias en `docs/evidencia/` y capturas en `docs/img/`, guardadas al cerrar cada fase, no al final.
