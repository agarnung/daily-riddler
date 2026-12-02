# CHECKLIST-ALEJANDRO — Daily Riddler

- **Cierre:** 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET)
- **Proyecto:** `app/` (Devvit Web + React + Hono + Redis)
- **Estado:** 93 % — juego completo, 366 acertijos, 27 tests, tipos y build OK. Demo real y vídeo subidos (0:50.5); faltan deploy/instalación, prueba real y Devpost.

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

### 0. Developer account y comandos (10 min)
- [ ] Abre <https://developers.reddit.com/create-account?cli=true> y crea la developer account con tu usuario de Reddit.
- [ ] Vuelve a la terminal y elige **“I have finished setting up my developer account; check again”**.
- [ ] Verifica el CLI con `npx devvit whoami`.

```bash
cd /opt/proyectos_personales/concursos/programacion/[ENVIADO] 18-daily-riddler/app
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run login
npm run deploy
npx devvit install <subreddit> daily-riddler
npm run dev   # opcional: playtest con recarga
```

- [ ] Si `daily-riddler` ya existe, cambia `name` en `devvit.json` y repite `npm run deploy`.


### 1. Cuenta y app (15 min)
- [x] Developer account creada.
- [x] `npm run login` completado.
- [ ] `npm run deploy`: abre el enlace de Reddit, crea la app `daily-riddler` y vuelve a ejecutar `npm run deploy`.
- [ ] Instálala en `r/RuneVaultDaily`: `npx devvit install RuneVaultDaily daily-riddler`.

### 2. Subreddit de demo (10 min)
- [x] Subreddit creado: <https://www.reddit.com/r/RuneVaultDaily/>.
- [ ] Comprueba que es público y tiene **<200 miembros**.
- [ ] Si no puedes, instala `dr-admin-approve` y documenta el motivo.

### 3. Prueba real (20 min)
- [ ] Crea el post de la app en el subreddit.
- [ ] Prueba: acierto, fallo, pista tras 2 intentos, racha, leaderboard y comentario.
- [ ] Comprueba que la respuesta solo aparece al terminar.
- [ ] Prueba una respuesta con tilde (`sed` vs `La sed`) y una sin relación.

### 4. Vídeo <1 min (30 min)
- [x] Sigue el guion de `SUBMISSION.md`.
- [x] Graba en horizontal, 1080p.
- [x] Muestra un acierto, la barra de cercanía, la pista y el leaderboard.
- [x] Demo real montada: `video-edit/daily-riddler-demo.mp4` (0:50.5, 1920×1080, UI real con backend local simulado) y versión 3:2 para la app listing en `app/assets/promo/featuring.mp4`.
- [x] Subido a YouTube: https://youtu.be/7ow8IRpEsKA

### 5. Devpost y app listing (20 min)
- [ ] Rellena título, descripción, repo, URL de la app y vídeo.
- [ ] Adjunta capturas del juego, la cercanía, la pista y el leaderboard.
- [ ] En la app listing, pon **Display name**: `Daily Riddler`; **Description**: `One riddle a day inside Reddit, answered in your own words.`; **App category**: Games/Puzzle; **NSFW**: No.
- [ ] Sube **Promotional icon**: `app/assets/promo/icon-512.png`; **Tile image**: `app/assets/promo/tile-560x256.png`; **Featuring asset**: vídeo MP4 `app/assets/promo/featuring.mp4` (3:2, 1500×1000, 0:11.0); **Fallback asset**: `app/assets/promo/fallback-1500x1000.png`.
- [ ] **Featuring description** (máx. 35): `One riddle a day`; **Tile tagline** (máx. 20): `Daily riddle`.
- [ ] Revisa elegibilidad y reglas.
- [ ] Additional info: username `aga0600`; app page `https://developers.reddit.com/apps/daily-riddler`; test post pendiente; ported game: **Yes**; original `https://github.com/agarnung/web-riddler`.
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
