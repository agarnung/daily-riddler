# Daily Riddler — Devpost submission pack

> **Deadline: 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET).**
> App: [`app/`](app/). Category: **Best Ported Daily Game**.
> Devpost: <https://redditgameofday2026.devpost.com/>

## Title

**Daily Riddler — one riddle a day, answered in your own words**

## Elevator pitch

A daily riddle inside Reddit. Write an answer, get a closeness score from 0 to
100, keep your streak and post a spoiler-free result. Ported from the author's own
`web-riddler` and rebuilt as a native daily game.

## The problem

Riddles are a natural daily habit, but most riddle sites lose players at the link,
the signup or the app install. Reddit already has the community and the comment
thread; the game should live there.

## The solution

- A **custom Devvit Web post** with an inline splash and an expanded game.
- **One deterministic riddle per date**, from a 366-entry bank (365 + leap day).
- **Free-text answers**, scored 0–100 by a local matcher: normalisation,
  synonyms, Levenshtein typo tolerance and token overlap.
- **Five tries**, a hint after two, a score, a streak and a daily leaderboard.
- **Spoiler-free result** posted as a Reddit comment.
- A **moderator menu action** to create the day's post.

## What is ported and what is new

`web-riddler` is the author's MIT Astro/Svelte game: a riddle is shown, the
player types an answer, and a sentence-embedding cosine similarity produces a
closeness bar. Daily Riddler keeps that core loop and adds the Reddit-native daily
layer (date seed, attempts, hint, streak, leaderboard, comment share, menu action).

The closeness is computed **locally** instead of calling a hosted embedding API.
That is a deliberate trade-off: no token, no network hop, no cold start, at the cost
of lexical rather than transformer-based semantics. The player-facing mechanic is the
same: free text in, closeness out, exact and synonymous answers score 100.

## Tech stack

- **Devvit Web 0.15** — custom post, inline + expanded entrypoints.
- **React 19 + Tailwind CSS 4 + Vite** — client.
- **Hono** — server endpoints.
- **Redis** — per-day player state, streaks, sorted-set leaderboard, TTLs.
- **Reddit API** — app comment for the share action.
- **TypeScript** — pure rules engine shared by client and server.

## Dataset

- **366 riddles** in `app/src/shared/riddles/`.
- 222 from the author's own `web-riddler`; 144 written for this project.
- Every entry: question, canonical answer, accepted synonyms, hint, category.
- Tests enforce 366 entries, unique questions, non-empty answers and a leap-day
  mapping that keeps normal dates stable across leap years.

## Devvit / Reddit features used

- Custom post with inline splash and expanded game.
- Redis for state, streaks and the daily leaderboard.
- Reddit API `submitComment` for the result.
- Moderator menu action to create a post.
- `onAppInstall` trigger to create the first post.
- Devvit Journeys telemetry for the session lifecycle (`appReady`, `start`,
  `progress`, `interaction`, `end`).
- Client bundle audit: `npm run build` fails if the riddle dataset or the answer
  selector leaks into the client.
- Deterministic date seed so the whole community shares the riddle.

## What the judges should try

1. Open the demo post and tap **Read today's riddle**.
2. Type a wrong answer, then a close one; watch the closeness bar.
3. Use the hint after two tries and solve the riddle.
4. Check the streak, the leaderboard and the comment share.
5. Open the next day's riddle.

## Video script (<1 min — hard limit)

| Time | What to show |
|---|---|
| 0:00–0:08 | Problem: riddle sites lose players at links and signups. |
| 0:08–0:18 | Inline post in the feed; tap **Read today's riddle**. |
| 0:18–0:32 | Type a wrong answer, then a close one; show the closeness bar. |
| 0:32–0:42 | Use the hint and solve it; show score and streak. |
| 0:42–0:50 | Post the spoiler-free result; show the leaderboard. |
| 0:50–0:57 | Daily seed, local matcher, Redis state and server-side answer. |
| 0:57–1:00 | Moderator menu creates the next post; closing shot. |

## Submission rules we must respect

- **Multiple submissions are allowed**, but each one must be **unique and
  substantially different**; a project can only win **one prize**.
- Demo subreddit must be **public with fewer than 200 members**, or install
  `dr-admin-approve`.
- Submission needs the **app listing link**
  (`developers.reddit.com/apps/daily-riddler`), a **detailed README.md in the app
  root**, and the **test subreddit + demo post** links.
- The video is optional, but if included it must be **under 1 minute**.
- Every material must be the entrant's original work or properly licensed.
  **Verify the 222 imported riddles before publishing.**

## Built during the hackathon

The daily layer, matcher, server, client, 144 new riddles and tests were written
during the hackathon window. The ported core is the author's prior MIT project
`web-riddler`; the changes are the daily seed, the 366-entry bank, the local
matcher, the attempt/hint/score loop, the streak, the leaderboard, the Reddit
comment share and the Devvit Web app.

## Links to fill before submitting

- Devvit app: `https://developers.reddit.com/apps/daily-riddler`
- Demo subreddit: `https://www.reddit.com/r/<subreddit>/`
- Demo post: `https://www.reddit.com/r/<subreddit>/comments/<post-id>`
- Public video: `https://youtu.be/<id>`
- Optional public repo: `https://github.com/agarnung/daily-riddler`

## Pre-submit checklist

- [ ] `npm run test:unit` (15/15) and `npm run test:types` pass.
- [ ] `npm run build` produces `dist/client` and `dist/server`.
- [ ] `npm run login` and `npm run deploy` succeed.
- [ ] App installed on a public demo subreddit with <200 members.
- [ ] Inline splash and expanded game render.
- [ ] Wrong, close and correct answers; hint; streak; leaderboard; comment.
- [ ] Video uploaded as public/unlisted on YouTube, **under 1 minute**.
- [ ] Devpost form completed before **8-dic-2026 18:00 PST**.
