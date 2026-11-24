import { RIDDLES, RIDDLE_COUNT } from './riddles';
import type { Riddle } from './riddles/types';
import { MAX_ATTEMPTS, MAX_SCORE, SOLVE_THRESHOLD } from './limits';

const DAY_MS = 86_400_000;
const EPOCH_MS = Date.UTC(2026, 0, 1);

export const normalize = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const stripArticle = (text: string): string =>
  text.replace(/^(a|an|the|el|la|lo|los|las|un|una|unos|unas)\s+/, '').trim();

const variants = (text: string): string[] => {
  const base = normalize(text);
  const noArticle = stripArticle(base);
  return [...new Set([base, noArticle].filter(Boolean))];
};

const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        (current[j - 1] ?? 0) + 1,
        (previous[j] ?? 0) + 1,
        (previous[j - 1] ?? 0) + cost
      );
    }
    previous = current;
  }
  return previous[b.length] ?? Math.max(a.length, b.length);
};

const jaccard = (a: string, b: string): number => {
  const left = new Set(a.split(' ').filter(Boolean));
  const right = new Set(b.split(' ').filter(Boolean));
  if (!left.size || !right.size) return 0;
  const intersection = [...left].filter((token) => right.has(token)).length;
  const union = new Set([...left, ...right]).size;
  return union ? intersection / union : 0;
};

export const closeness = (input: string, riddle: Riddle): number => {
  const user = normalize(input);
  if (!user) return 0;
  const userNoArticle = stripArticle(user);
  const targets = [riddle.answer, ...riddle.accepted].flatMap(variants);
  let best = 0;

  for (const target of targets) {
    if (!target) continue;
    const targetNoArticle = stripArticle(target);
    if (user === target || userNoArticle === targetNoArticle) return 100;

    const maxLength = Math.max(user.length, target.length, 1);
    const lev = 1 - levenshtein(user, target) / maxLength;
    const maxNoArticle = Math.max(userNoArticle.length, targetNoArticle.length, 1);
    const levNoArticle =
      1 - levenshtein(userNoArticle, targetNoArticle) / maxNoArticle;
    const overlap = jaccard(user, target);
    const contained =
      target.includes(user) || user.includes(target) ? 0.85 : 0;

    const score = Math.max(lev, levNoArticle, overlap, contained);
    if (score > best) best = score;
  }

  return Math.round(Math.max(0, Math.min(1, best)) * 100);
};

export const closenessLabel = (value: number): string => {
  if (value >= SOLVE_THRESHOLD) return 'Correct';
  if (value >= 60) return 'Warm';
  if (value >= 35) return 'Getting warm';
  return 'Cold';
};

const isLeapYear = (year: number): boolean =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const puzzleNumberFor = (date: string): number => {
  const parts = date.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return 0;
  return Math.floor((Date.UTC(year, month - 1, day) - EPOCH_MS) / DAY_MS) + 1;
};

export const todayKey = (now: Date = new Date()): string =>
  now.toISOString().slice(0, 10);

export const previousDateKey = (date: string): string => {
  const parts = date.split('-').map(Number);
  const year = parts[0] ?? 0;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(Date.UTC(year, month - 1, day) - DAY_MS)
    .toISOString()
    .slice(0, 10);
};

export const riddleForDate = (date: string): Riddle => {
  const parts = date.split('-').map(Number);
  const year = parts[0] ?? 2026;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;

  // The 366th riddle is reserved for 29 February, so the other 365 map
  // one-to-one to calendar dates across normal and leap years.
  if (month === 2 && day === 29) {
    return RIDDLES[RIDDLE_COUNT - 1] ?? RIDDLES[0]!;
  }

  const dayOfYear =
    Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / DAY_MS) + 1;
  const adjusted = isLeapYear(year) && dayOfYear > 60 ? dayOfYear - 1 : dayOfYear;
  const index = Math.min(Math.max(adjusted - 1, 0), RIDDLE_COUNT - 2);
  return RIDDLES[index] ?? RIDDLES[0]!;
};

export const scoreForWin = (attempts: number): number => {
  const clamped = Math.min(Math.max(attempts, 1), MAX_ATTEMPTS);
  return Math.max(100, MAX_SCORE - (clamped - 1) * 180);
};

