# CHECKLIST-ALEJANDRO — Daily Riddler

- **Cierre:** 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET)
- **Proyecto:** `app/` (Devvit Web + React + Hono + Redis)
- **Estado:** 85 % — juego completo, 366 acertijos, 27 tests, tipos y build OK. Faltan cuenta, deploy, demo, vídeo y Devpost.

## Hecho

- [x] App Devvit Web sobre la plantilla oficial `devvit-template-react`.
- [x] Dataset de **366 acertijos** (365 + 1 para el 29 de febrero): 222 importados + 144 nuevos.
- [x] Matcher local: normalización, artículos ES/EN, sinónimos, Levenshtein y solapamiento de tokens.
- [x] Selección diaria determinista y estable entre años bisiestos.
- [x] 27 tests: dataset, leap day, matcher, estado con `MemoryStore`, estado corrupto, rate limiting y claves independientes.
- [x] Servidor Hono con `/api/init`, `/api/guess`, `/api/leaderboard` y `/api/share`.
- [x] Redis: estado por jugador/día, rachas, leaderboard y TTL.
- [x] Rate limiting por usuario/minuto y `GameStore` inyectable para tests.
- [x] Comentario de resultado vía `reddit.submitComment` (`runAs: 'APP'`).
- [x] UI React/Tailwind distinta de Rune Vault: tema papel claro, input libre, barra de cercanía.
- [x] Accesibilidad básica: intentos, pista y resultado con `aria-live`.
- [x] `npx tsc --build` limpio y `npm run build` OK.
- [x] Banco revisado: sin preguntas en español, sin respuestas placeholder ni duplicadas.
- [x] Auditoría de bundle: el dataset no aparece en el cliente.

## Bloqueantes (solo tú) — en este orden

### 1. Cuenta y app (15 min)
- [ ] Entra en <https://developers.reddit.com> con tu cuenta.
- [ ] Ejecuta `npm run login`.
- [ ] Crea/registra la app `daily-riddler`.
- [ ] Ejecuta `npm run deploy`.
- [ ] Instala: `npx devvit install <subreddit> daily-riddler`.

### 2. Subreddit de demo (10 min)
- [ ] Crea un subreddit público nuevo para la demo.
- [ ] Comprueba que tiene **<200 miembros**.
- [ ] Si no puedes, instala `dr-admin-approve` y documenta el motivo.

### 3. Prueba real (20 min)
- [ ] Crea el post de la app en el subreddit.
- [ ] Prueba: acierto, fallo, pista tras 2 intentos, racha, leaderboard y comentario.
- [ ] Comprueba que la respuesta solo aparece al terminar.
- [ ] Prueba una respuesta con tilde (`sed` vs `La sed`) y una sin relación.

### 4. Vídeo <1 min (30 min)
- [ ] Sigue el guion de `SUBMISSION.md`.
- [ ] Graba en horizontal, 720p o 1080p.
- [ ] Muestra un acierto, la barra de cercanía, la pista y el leaderboard.
- [ ] Súbelo a YouTube como “no listado” y guarda el enlace.

### 5. Devpost (20 min)
- [ ] Rellena título, descripción, repo, URL de la app y vídeo.
- [ ] Adjunta capturas del juego y del leaderboard.
- [ ] Revisa elegibilidad y reglas.
- [ ] Envía antes del **8-dic-2026 18:00 PST**.

## Pendiente de licencia

- [x] `PROVENANCE.md` con la composición 222 importados + 144 originales.
- [x] `npm run audit:riddles` genera `riddles-audit.csv` con 366 filas revisables.
- [x] 28 entradas importadas sustituidas por acertijos originales; ver `RIDDLE-AUDIT.md`.
- [ ] Revisar una a una las 194 filas restantes marcadas `public-domain-candidate`.
- [ ] Sustituir las que no se puedan trazar a dominio público.

## Notas de diferenciación

- **Rune Vault** (envío 1): deducción de código, 4 runas, feedback exacto/parcial, tema oscuro.
- **Daily Riddler** (envío 2): acertijo diario, respuesta libre, cercanía semántica, tema papel claro.
- Mecánicas, contenido, UI, posts, vídeos y READMEs son distintos; la infraestructura diaria se reutiliza a propósito.
