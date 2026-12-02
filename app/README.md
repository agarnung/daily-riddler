# Daily Riddler — a daily riddle game for Reddit

Daily Riddler is a Devvit Web game that opens one riddle every day. The player
types a free-text answer and gets a **closeness score from 0 to 100**: exact and
synonymous answers score 100, small typos still score high, and unrelated answers
stay cold. Five tries, one hint, a daily streak, a leaderboard and a spoiler-free
comment share.

Built for **Reddit's Game of the Day Hackathon** as the ported entry
(**Best Ported Daily Game**) of the author's own [`web-riddler`](https://github.com/agarnung/web-riddler)
project.

## Screenshot

![Daily Riddler](assets/screenshots/daily-riddler.png)

## Why it is a real port

`web-riddler` is the author's MIT project: an Astro/Svelte game where a player
answers a riddle and the answer is compared with sentence embeddings
(`all-MiniLM-L6-v2`), showing a closeness bar. Daily Riddler keeps that core
loop — free-text answer + closeness — and adds the Reddit-native daily layer:

- one deterministic riddle per date (365 + 1 for leap day);
- five attempts, a hint after two, score, streak and a daily leaderboard;
- a spoiler-free result posted as a Reddit comment;
- a moderator menu action to create the day's post.

The original scores answers with sentence embeddings (`all-MiniLM-L6-v2`) and cosine
similarity. This port keeps the same player-facing contract — free text in, a 0–100
closeness out — but computes it with a **local lexical matcher** in
`src/shared/riddleGame.ts`: normalisation, ES/EN articles, accepted synonyms,
Levenshtein typo tolerance and token overlap.

The matcher is a deliberate default, not a dead end. It sits behind
`closeness(input, riddle)`, so the scoring backend can be upgraded without
touching the daily loop, server, client or tests:

- **Bundled ONNX embeddings** with `Transformers.js` and a small
  `all-MiniLM`/`bge-small` model served from the app assets, no API key.
- **Precomputed answer embeddings**: embed the 366 canonical answers and accepted
  synonyms offline, ship a small lookup table and vectorise the input locally.
- **Hosted embedding endpoint** behind a feature flag, for a richer semantic score.

None of these are enabled by default because the default must maximise
**compatibility** (works in every Reddit webview, including mobile, without a WebGPU
assumption), **efficiency** (no model download, no cold start, tiny bundle) and
**reliability** (deterministic, no third-party network calls, fully covered by the
27 tests). The daily layer, 366-riddle bank, hint, streak, leaderboard and comment
share are unchanged.

## Dataset

`src/shared/riddles/` contains exactly **366 riddles**: 365 for normal calendar
days plus one reserved for 29 February. The first 222 come from the author's own
`web-riddler` bank; the remaining 144 were written for this project. Every entry
has a question, a canonical answer, accepted synonyms, a hint and a category.

The dataset is validated by tests: 366 entries, no duplicate questions, non-empty
answers, and a leap-day mapping that keeps normal dates stable across leap years.

> **Before publishing:** verify the provenance/licence of the 222 imported riddles.
> The hackathon rules require the entrant to own or license every submitted
> material. If any imported riddle is not clearly licensed, replace it with an
> original one; the validator will catch a count regression.

## How to play

1. Read today's riddle.
2. Type an answer. You have five tries.
3. Each try returns a closeness score (0–100) and a bar.
4. A hint appears after two tries.
5. Solve it to build a streak and enter the daily leaderboard.
6. Post the spoiler-free result as a comment.

## Architecture

```
src/
  client/           React 19 + Tailwind 4 webview (splash + game)
  server/           Hono server on Devvit Web
    core/           post creation and Redis game state
    routes/         /api, /internal/menu, /internal/triggers
  shared/
    limits.ts       shared constants (attempts, threshold, hint)
    share.ts        client-safe spoiler-free share text
    riddleGame.ts   daily selection, matcher, scoring
    riddles/        366-entry dataset
tests/              node:test unit tests
```

- **`src/shared/riddleGame.ts`** — pure rules engine. No Devvit or React
  imports, so it is fully unit-testable: date mapping, leap day, normalisation,
  synonyms, Levenshtein, token overlap and scoring.
- **`src/shared/share.ts`** — client-safe share text. The client imports this,
  not `riddleGame.ts`, so the 366-riddle dataset never enters the client bundle.
- **`src/server/core/gameState.ts`** — Redis persistence: per-day player state
  in a hash, daily leaderboard in a sorted set, streaks in per-user keys, with
  TTLs on the daily keys.
- **Devvit Journeys** — `appReady`, `startJourney`, `progress`, `interaction` and
  `endJourney` are emitted from the client and handled by `/api/telemetry/*` on the
  server, so Reddit can measure the daily session lifecycle.
- **Audited client bundle** — `npm run build` runs `scripts/check-bundle.mjs` and
  fails if the riddle dataset or the answer selector leaks into the client.
- **`src/server/routes/api.ts`** — `GET /api/init`, `POST /api/guess`,
  `GET /api/leaderboard`, `POST /api/share`. The answer never leaves the server
  until the game is over.
- **`src/client`** — inline splash and expanded game. Light paper theme, distinct
  from the author's dark code-breaking entry.

## Commands

Requires Node 22+ and a Reddit account connected to Reddit developers.

```bash
npm install
npm run test:unit     # 27 logic + state + rate-limit tests
npm run test:types    # tsc project build
npm run lint
npm run build         # vite client + server bundle
npm run login         # devvit login
npm run dev           # devvit playtest
npm run deploy        # typecheck + lint + devvit upload
```

## Deploy and install

1. `npm run login`
2. `npm run deploy`
3. Install on a test subreddit:
   `npx devvit install <subreddit> daily-riddler`
4. Use the moderator menu **Create today's riddle** to create a post, or run
   `npm run dev` for an automatic playtest post.

Redis and Reddit API permissions are declared in `devvit.json`
(`permissions.redis` and `permissions.reddit.asUser: ["SUBMIT_COMMENT"]`).

## Data model

- `daily-riddler:<date>:players` — hash `userId -> { attempts, solved, score }`
- `daily-riddler:<date>:leaderboard` — sorted set `username -> score`
- `daily-riddler:<date>:attempts` — hash `username -> attempts`
- `daily-riddler:<userId>:streak` — current streak
- `daily-riddler:<userId>:last-win` — last solved date, used to continue streaks

## Honest limitations

- Closeness is lexical (normalisation, synonyms, Levenshtein, token overlap),
  not a transformer embedding. It is deterministic and free of external services.
- The leaderboard is per subreddit installation, the correct scope for a
  community game.
- Logged-out players are keyed by LOID; they can play but only usernames appear
  on the leaderboard.
- The 222 imported riddles need a provenance/licence check before publishing.

## Attribution

The project starts from Reddit's official `devvit-template-react` (BSD-3-Clause).
The template's license and copyright notice are kept in [`LICENSE`](LICENSE).
The riddle concept is ported from the author's MIT `web-riddler` project.
