# Daily Riddler — Devpost submission

## Project name

Daily Riddler — one riddle a day, answered in your own words

## Elevator pitch

A daily riddle inside Reddit. Answer in your own words, get a closeness score from 0 to 100, keep your streak and post a spoiler-free result. Ported from the author's own web-riddler.

## Inspiration

Riddles are a natural daily habit, but most riddle sites lose players at the link, the signup or the app install. Reddit already has the community and the comment thread, so the game should live there. I had already built `web-riddler`, a small Astro/Svelte game where you type an answer and a sentence-embedding model scores how close you are. Daily Riddler takes that core loop and rebuilds it as a native Reddit daily game.

## What it does

Daily Riddler shows one deterministic riddle per date, drawn from a 366-entry bank (365 days plus leap day), so everyone in the subreddit gets the same puzzle at the same time. You answer in your own words and get a closeness score from 0 to 100 instead of a simple right/wrong. You have five tries, a hint appears after two, and your daily streak rewards coming back. When you finish, you can post a spoiler-free result as a Reddit comment and compare with the rest of the community. Moderators get a menu action to create the day's post, and the app creates the first post on install.

## How we built it

It is a Devvit Web 0.15 app with an inline splash and an expanded game, built with React 19, Tailwind CSS 4, Vite and Hono, with Redis for per-day player state, streaks, a sorted-set leaderboard and TTLs. The rules engine is pure TypeScript shared by client and server. The closeness matcher lives in `closeness(input, riddle)` and uses normalisation, ES/EN articles, accepted synonyms, Levenshtein typo tolerance and token overlap. The riddle bank has 366 entries: 222 from my own `web-riddler` and 144 written for this project. Tests enforce the dataset size, unique questions, non-empty answers and a leap-day mapping that keeps normal dates stable across leap years. A client bundle audit fails the build if the riddle dataset or the answer selector leaks into the client.

## Challenges we ran into

The original used sentence embeddings, which are expensive in a Reddit webview: model download, cold start and mobile compatibility. I replaced them with a local lexical matcher that keeps the same player-facing contract while staying deterministic and offline. Getting typo tolerance and Spanish/English synonyms right without being too generous was the hard part. I also had to make the date seed stable across leap years, keep answers out of the client bundle, and design Redis keys and TTLs so streaks and the leaderboard stay correct across days.

## Accomplishments that we're proud of

A complete daily loop that works inside a real Reddit post: splash, riddle, free-text answers, closeness bar, hint, score, streak, leaderboard and a spoiler-free comment. A 366-entry riddle bank with 144 new riddles. A matcher fully covered by 27 tests that can be upgraded to embeddings behind the same function. And a port that is honest about what came from the original and what was rebuilt for Reddit.

## What we learned

Daily games are mostly about fairness and trust: the same puzzle for everyone, a stable date seed, and a score that feels earned. Porting is not translating code; it is re-deciding which parts of the original experience matter and which parts must change for the new platform. Small deterministic systems are easier to test, reason about and ship than clever ones.

## What's next for Daily Riddler — one riddle a day, answered in your own words

Optional embeddings behind a feature flag, using bundled ONNX models or precomputed answer vectors, to make the closeness score richer without changing the loop. More languages, weekly and monthly leaderboards, difficulty tiers, and community-submitted riddles with moderation. The long-term goal is a small, fair daily ritual that fits inside Reddit and gives everyone the same puzzle at the same time.

## Built with

Devvit, Devvit Web, Reddit, React, React 19, TypeScript, Tailwind CSS, Vite, Hono, Redis, Node.js, JavaScript, HTML, CSS, Game, Puzzle, Daily game, Word game, Riddles, ESLint, Prettier, npm

## Try it out

- App page: `https://developers.reddit.com/apps/daily-riddler`
- Demo subreddit: `https://www.reddit.com/r/DailyRiddlerDaily/`
- Test post: `https://www.reddit.com/r/DailyRiddlerDaily/comments/1y9b6uo/daily_riddler_todays_riddle/`
- Source (optional, public): `https://github.com/agarnung/daily-riddler`
- Original game: `https://github.com/agarnung/web-riddler`

## Project media

### Image gallery

JPG, PNG or GIF, 5 MB max, 3:2 ratio, up to 15 images.

- `app/assets/promo/featuring-1500x1000.png` (1500×1000, 3:2)
- `app/assets/promo/fallback-1500x1000.png` (1500×1000, 3:2)
- `video-edit/shots/title-3x2.png` (1620×1080, 3:2)
- `video-edit/shots/closing-3x2.png` (1620×1080, 3:2)

### Video demo link

`https://youtu.be/7ow8IRpEsKA`

## Additional info

### Sponsor / Special Prizes

Dejar en blanco (las únicas opciones son Devvit Helper Award y Feedback Awards; ninguna aplica).

### Reddit username

`aga0600`

### developers.reddit.com app page

`https://developers.reddit.com/apps/daily-riddler`

### Link to test post

`https://www.reddit.com/r/DailyRiddlerDaily/comments/1y9b6uo/daily_riddler_todays_riddle/`

### Nominate a most helpful user

N/A

### Is this submission a ported game?

Yes

### If this app is a port, link your original game

`https://github.com/agarnung/web-riddler`
