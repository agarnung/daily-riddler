import type { GameStore } from './store';
import type { AttemptRecord, LeaderboardEntry } from '../../shared/api';
import { HINT_AFTER, MAX_ATTEMPTS, SOLVE_THRESHOLD } from '../../shared/limits';
import {
  closeness,
  previousDateKey,
  riddleForDate,
  scoreForWin,
} from '../../shared/riddleGame';

export type PlayerState = {
  date: string;
  attempts: AttemptRecord[];
  solved: boolean;
  score: number;
};

export const emptyPlayerState = (date: string): PlayerState => ({
  date,
  attempts: [],
  solved: false,
  score: 0,
});

const dayPlayersKey = (date: string): string => `daily-riddler:${date}:players`;
const dayAttemptsKey = (date: string): string => `daily-riddler:${date}:attempts`;
const dayLeaderboardKey = (date: string): string =>
  `daily-riddler:${date}:leaderboard`;
const streakKey = (userId: string): string => `daily-riddler:${userId}:streak`;
const lastWinKey = (userId: string): string => `daily-riddler:${userId}:last-win`;
const DAY_TTL_SECONDS = 60 * 60 * 24 * 45;

export const loadPlayerState = async (
  store: GameStore,
  date: string,
  userId: string
): Promise<PlayerState> => {
  const raw = await store.hGet(dayPlayersKey(date), userId);
  if (!raw) return emptyPlayerState(date);
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return {
      date,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      solved: parsed.solved === true,
      score: typeof parsed.score === 'number' ? parsed.score : 0,
    };
  } catch {
    return emptyPlayerState(date);
  }
};

export const savePlayerState = async (
  store: GameStore,
  date: string,
  userId: string,
  state: PlayerState
): Promise<void> => {
  await store.hSet(dayPlayersKey(date), { [userId]: JSON.stringify(state) });
  await store.expire(dayPlayersKey(date), DAY_TTL_SECONDS);
};

export const getStreak = async (
  store: GameStore,
  userId: string
): Promise<number> => {
  const raw = await store.get(streakKey(userId));
  const value = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(value) ? value : 0;
};

export const recordWin = async (
  store: GameStore,
  date: string,
  userId: string
): Promise<number> => {
  const [lastWin, streakRaw] = await Promise.all([
    store.get(lastWinKey(userId)),
    store.get(streakKey(userId)),
  ]);
  const current = streakRaw ? Number.parseInt(streakRaw, 10) : 0;
  const next =
    lastWin === previousDateKey(date) && Number.isFinite(current)
      ? current + 1
      : 1;
  await store.mSet({
    [streakKey(userId)]: String(next),
    [lastWinKey(userId)]: date,
  });
  return next;
};

export const recordLeaderboard = async (
  store: GameStore,
  date: string,
  username: string,
  score: number,
  attempts: number
): Promise<void> => {
  await Promise.all([
    store.zAdd(dayLeaderboardKey(date), { member: username, score }),
    store.hSet(dayAttemptsKey(date), { [username]: String(attempts) }),
    store.expire(dayLeaderboardKey(date), DAY_TTL_SECONDS),
    store.expire(dayAttemptsKey(date), DAY_TTL_SECONDS),
  ]);
};

export const getLeaderboard = async (
  store: GameStore,
  date: string
): Promise<LeaderboardEntry[]> => {
  const [top, attempts] = await Promise.all([
    store.zRange(dayLeaderboardKey(date), 0, 9, {
      by: 'rank',
      reverse: true,
    }),
    store.hGetAll(dayAttemptsKey(date)),
  ]);
  return top.map((entry, index) => ({
    rank: index + 1,
    username: entry.member,
    score: entry.score,
    attempts: Number.parseInt(attempts[entry.member] ?? '0', 10) || 0,
  }));
};

export type GuessOutcome = {
  closeness: number;
  solved: boolean;
  attempts: number;
  score: number;
  streak: number;
  hint: string | null;
  answer?: string;
};

export const applyGuess = async (
  store: GameStore,
  date: string,
  userId: string,
  username: string,
  input: string
): Promise<GuessOutcome> => {
  const state = await loadPlayerState(store, date, userId);
  if (state.solved) throw new Error('today already solved');
  if (state.attempts.length >= MAX_ATTEMPTS) {
    throw new Error('no attempts left today');
  }

  const riddle = riddleForDate(date);
  const value = closeness(input, riddle);
  state.attempts.push({ text: input.trim(), closeness: value });

  const solved = value >= SOLVE_THRESHOLD;
  let streak = await getStreak(store, userId);

  if (solved) {
    state.solved = true;
    state.score = scoreForWin(state.attempts.length);
    streak = await recordWin(store, date, userId);
    await recordLeaderboard(
      store,
      date,
      username,
      state.score,
      state.attempts.length
    );
  }

  await savePlayerState(store, date, userId, state);

  const finished = solved || state.attempts.length >= MAX_ATTEMPTS;
  const hint =
    !solved && state.attempts.length >= HINT_AFTER ? riddle.hint : null;

  return {
    closeness: value,
    solved,
    attempts: state.attempts.length,
    score: state.score,
    streak,
    hint,
    ...(finished ? { answer: riddle.answer } : {}),
  };
};
