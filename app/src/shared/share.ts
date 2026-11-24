import { MAX_ATTEMPTS, SOLVE_THRESHOLD } from './limits';

export const shareText = (
  puzzleNumber: number,
  attempts: number,
  solved: boolean,
  closenessValues: readonly number[]
): string => {
  const result = solved ? `${attempts}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`;
  const grid = closenessValues
    .map((value) => (value >= SOLVE_THRESHOLD ? '🟩' : value >= 50 ? '🟨' : '⬛'))
    .join('');
  return `Daily Riddler #${puzzleNumber} ${result}\n\n${grid}`;
};
