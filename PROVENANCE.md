# Riddle provenance — Daily Riddler

## Composition

- **222 imported slots** from the author's own `web-riddler` project
  (`src/shared/riddles/existing.ts`).
- **144 riddles written for this project**:
  - `new-a.ts`: 48
  - `new-b.ts`: 48
  - `new-c.ts`: 48
- **Total: 366** (365 normal days + leap day).

## Imported 222 — audit result

The imported set comes from the author's own `web-riddler` bank. That bank is a
curated mix of traditional/public-domain riddles and original riddles; its own
`PROVENANCE.md` records the public-domain reference and says a per-entry source
review is still pending.

During this audit, **28 imported entries were replaced with original riddles**:
33, 46, 48, 95, 101, 113, 120, 132, 136, 139, 142, 145, 151, 155, 157,
161, 166, 176, 185, 188, 196, 199, 205, 213, 218, 219, 221 and 222.

The reasons were one or more of: modern phrasing with unclear authorship, a wrong
or weak answer, a duplicate answer, awkward grammar, or sensitive content.

- **28 original replacements** in the imported slots.
- **194 traditional/public-domain candidates** remain in the imported slots.
- **144 original riddles** in `new-a.ts`, `new-b.ts` and `new-c.ts`.
- **172 original riddles total** (28 replacements + 144 new).
- **194 public-domain candidates** still need a final one-by-one source check.

Do **not** claim that all 194 are public domain until that final check is done.
They are traditional riddles and are disclosed here as candidates, not as verified
licensed text.

## Public-domain reference

The traditional layer of the author's `web-riddler` bank uses:

- *Adivinanzas corrientes en Chile* (Eliodoro Flores, 1911), Wikisource:
  <https://es.wikisource.org/wiki/Adivinanzas_corrientes_en_Chile>
  (public domain).

## Pending review

- [x] Export all 366 rows to `riddles-audit.csv` with a `review` column.
- [x] Replace 28 imported entries that were modern, weak, wrong, duplicated or
  sensitive.
- [ ] Review the 194 `public-domain-candidate` rows one by one.
- [ ] Mark each candidate `public-domain` or `replace`.
- [ ] Replace any candidate that cannot be traced to a public-domain source.
- [ ] Re-run `npm run audit:riddles` after replacements.
- [ ] Keep `npm run test:unit` green (27 tests).

## How to verify

```bash
cd app
npm run audit:riddles   # writes riddles-audit.csv with 366 rows
npm run test:unit       # 27 tests: dataset, matcher, state and limits
npm run test:types
npm run build
```

## Why this matters

The hackathon rules require every submitted material to be the entrant's own work
or properly licensed. The 144 new riddles and the 28 replacements are original;
the 194 remaining imported riddles are disclosed as traditional/public-domain
candidates and are still under review. Any candidate that cannot be traced must be
replaced before publishing.
