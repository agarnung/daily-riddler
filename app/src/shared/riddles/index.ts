import type { Riddle } from './types';
import { EXISTING_RIDDLES } from './existing';
import { NEW_RIDDLES_A } from './new-a';
import { NEW_RIDDLES_B } from './new-b';
import { NEW_RIDDLES_C } from './new-c';

const SEEDS = [
  ...EXISTING_RIDDLES,
  ...NEW_RIDDLES_A,
  ...NEW_RIDDLES_B,
  ...NEW_RIDDLES_C,
] as const;

const canonical = (answer: string): string =>
  answer
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim();

export const RIDDLES: Riddle[] = SEEDS.map((seed, index) => ({
  id: index + 1,
  question: seed[0].trim(),
  answer: canonical(seed[1]),
  accepted: seed[2].map((value) => value.trim()).filter(Boolean),
  hint: seed[3].trim(),
  category: seed[4],
}));

export const RIDDLE_COUNT = RIDDLES.length;
