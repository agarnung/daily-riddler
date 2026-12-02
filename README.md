# Daily Riddler — Reddit's Game of the Day

> **GitHub topics (pendientes de añadir):** `reddit`, `devvit`, `game`, `daily-game`, `riddle`, `typescript`

> **Estado:** abierto; cierre **8-dic-2026, 18:00 PST** (9-dic-2026, 03:00 CET).
> Proyecto: [`app/`](app/) — **Daily Riddler**, port diario de `web-riddler`.
> Pack de envío: [`SUBMISSION.md`](SUBMISSION.md). Checklist: [`CHECKLIST-ALEJANDRO.md`](CHECKLIST-ALEJANDRO.md).

## Qué es

Port a Devvit Web del proyecto propio [`web-riddler`](https://github.com/agarnung/web-riddler):
un acertijo al día, respuesta libre y una puntuación de cercanía de 0 a 100.
Añade el bucle diario nativo de Reddit: cinco intentos, pista, puntuación,
racha, leaderboard y comentario sin spoilers.

## Categoría

**Best Ported Daily Game**. Es un port real de un proyecto propio (MIT), no un
reskin: conserva la mecánica de respuesta libre + cercanía y añade la capa diaria
de Reddit. Es **sustancialmente distinto** del otro envío, **Rune Vault**
(deducción de código con runas), en mecánica, contenido, UI, post y vídeo.

## Dataset

- **366 acertijos**: 365 para días normales + 1 para el 29 de febrero.
- 222 vienen del banco propio de `web-riddler`; 144 son nuevos de este proyecto.
- Validado por tests: 366 entradas, preguntas únicas, respuestas no vacías y
  mapeo estable entre años bisiestos.
- **Pendiente:** verificar la procedencia/licencia de los 222 importados antes de
  publicar; sustituir cualquiera que no esté claramente licenciado.

## Motor de cercanía

El `web-riddler` original usa **sentence embeddings** (`all-MiniLM-L6-v2`) y similitud
coseno. Este port mantiene el contrato visible (texto libre → cercanía 0–100) con un
**matcher léxico local** en `app/src/shared/riddleGame.ts`: normalización, artículos
ES/EN, sinónimos, Levenshtein y solapamiento de tokens.

El matcher está detrás de `closeness(input, riddle)`, así que se puede cambiar sin
tocar el bucle diario, el servidor, el cliente ni los tests. Opciones de extensión:

- embeddings ONNX empaquetados con `Transformers.js` y un modelo pequeño;
- embeddings de las 366 respuestas precalculados y una tabla local;
- endpoint de embeddings opcional detrás de un flag.

No se activan por defecto para maximizar **compatibilidad** (cualquier webview de
Reddit, también móvil, sin exigir WebGPU), **eficiencia** (sin descargas de modelo,
sin cold starts, bundle pequeño) y **fiabilidad** (determinista, sin llamadas a terceros,
cubierto por los 27 tests).

## Estado verificado

- `npm run test:unit`: **27/27**.
- `npx tsc --build`: limpio.
- `npm run build`: OK (`dist/client` + `dist/server`).

## Enlaces oficiales

- Devpost: <https://redditgameofday2026.devpost.com/>
- Reglas: <https://redditgameofday2026.devpost.com/rules>
- Devvit Web: <https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview>
- `web-riddler`: <https://github.com/agarnung/web-riddler>

## Checklist de envío

1. Verificar la licencia del banco de acertijos importado.
2. `npm run login`, `npm run deploy` e instalar en un subreddit público <200.
3. Probar el post real y revisar el vídeo <1 min (`video-edit/daily-riddler-demo.mp4`).
4. Enviar en Devpost antes del **8-dic-2026, 18:00 PST**.
