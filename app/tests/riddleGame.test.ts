import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RIDDLES, RIDDLE_COUNT } from '../src/shared/riddles/index.ts';
import type { Riddle } from '../src/shared/riddles/types.ts';
import {
  HINT_AFTER,
  MAX_ATTEMPTS,
  SOLVE_THRESHOLD,
} from '../src/shared/limits.ts';
import {
  closeness,
  closenessLabel,
  previousDateKey,
  puzzleNumberFor,
  riddleForDate,
  scoreForWin,
  todayKey,
} from '../src/shared/riddleGame.ts';
import { shareText } from '../src/shared/share.ts';

const riddle = (answer: string, accepted: string[] = []): Riddle => ({
  id: 1,
  question: 'test',
  answer,
  accepted,
  hint: '',
  category: 'classic',
});

test('dataset has exactly 366 riddles', () => {
  assert.equal(RIDDLE_COUNT, 366);
  assert.equal(RIDDLES.length, 366);
});

test('every riddle has a question and an answer', () => {
  for (const item of RIDDLES) {
    assert.ok(item.question.length > 0);
    assert.ok(item.answer.length > 0);
  }
});

test('questions are unique', () => {
  const seen = new Set<string>();
  for (const item of RIDDLES) {
    const key = item.question.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    assert.ok(!seen.has(key), `duplicate question: ${item.question}`);
    seen.add(key);
  }
});

test('the 366th riddle is reserved for leap day', () => {
  assert.equal(riddleForDate('2028-02-29').answer, 'leap day');
  assert.equal(riddleForDate('2028-02-29').id, 366);
});

test('normal dates map to the same riddle across leap years', () => {
  assert.equal(
    riddleForDate('2028-03-01').answer,
    riddleForDate('2027-03-01').answer
  );
  assert.equal(
    riddleForDate('2028-12-31').answer,
    riddleForDate('2027-12-31').answer
  );
});

test('the first and last normal days map to the first and 365th riddles', () => {
  assert.equal(riddleForDate('2026-01-01').id, 1);
  assert.equal(riddleForDate('2026-12-31').id, 365);
});

test('exact, article and case variants score 100', () => {
  const target = riddle('clock', ['a clock']);
  assert.equal(closeness('clock', target), 100);
  assert.equal(closeness('Clock!', target), 100);
  assert.equal(closeness('a clock', target), 100);
  assert.equal(closeness('the clock', target), 100);
  assert.equal(closeness('sed', { ...target, answer: 'La sed', accepted: ['La sed'] }), 100);
  assert.equal(closeness('aire', { ...target, answer: 'El aire', accepted: ['El aire'] }), 100);
});

test('accepted synonyms score 100', () => {
  const target = riddle('telephone', ['phone']);
  assert.equal(closeness('phone', target), 100);
  assert.equal(closeness('Telephone', target), 100);
});

test('a small typo still clears the solve threshold', () => {
  const target = riddle('elephant');
  const score = closeness('elephan', target);
  assert.ok(score >= SOLVE_THRESHOLD, `expected >= ${SOLVE_THRESHOLD}, got ${score}`);
  assert.ok(score < 100);
});

test('unrelated answers score low', () => {
  const target = riddle('clock');
  assert.ok(closeness('banana', target) < 35);
  assert.ok(closeness('', target) === 0);
});

test('closeness labels are ordered', () => {
  assert.equal(closenessLabel(100), 'Correct');
  assert.equal(closenessLabel(65), 'Warm');
  assert.equal(closenessLabel(40), 'Getting warm');
  assert.equal(closenessLabel(10), 'Cold');
});

test('score decreases with attempts and stays positive', () => {
  assert.equal(scoreForWin(1), 1000);
  assert.ok(scoreForWin(2) < scoreForWin(1));
  assert.ok(scoreForWin(MAX_ATTEMPTS) > 0);
});

test('dates, puzzle numbers and previous dates are consistent', () => {
  assert.equal(puzzleNumberFor('2026-01-01'), 1);
  assert.equal(puzzleNumberFor('2026-01-02'), 2);
  assert.equal(previousDateKey('2028-03-01'), '2028-02-29');
  assert.equal(previousDateKey('2026-01-01'), '2025-12-31');
  assert.equal(todayKey(new Date('2026-12-08T23:59:00Z')), '2026-12-08');
});

test('hint appears only after the configured number of tries', () => {
  assert.equal(HINT_AFTER, 2);
  assert.ok(MAX_ATTEMPTS >= HINT_AFTER);
});

test('share text is spoiler-free and shows the closeness grid', () => {
  const text = shareText(12, 3, true, [100, 64, 30]);
  assert.match(text, /Daily Riddler #12 3\/5/);
  assert.match(text, /🟩🟨⬛/);
  assert.ok(!text.includes('clock'));
});

test('the bank has no Spanish leftovers', () => {
  for (const item of RIDDLES) {
    assert.ok(!/[¿¡]|\bqué\b|\bsoy\b/i.test(item.question), `Spanish question: ${item.question}`);
  }
});

test('the bank has no placeholder or broken answers', () => {
  for (const item of RIDDLES) {
    assert.ok(!/^answer:?$/i.test(item.answer), `placeholder answer: ${item.answer}`);
    assert.ok(!/i don't know|toedsloth|olbiously|lolz/i.test(item.answer), `broken answer: ${item.answer}`);
    assert.ok(!/[.!?]$/.test(item.answer), `trailing punctuation: ${item.answer}`);
  }
});

test('the imported bank has no non-riddle trivia or puzzles', () => {
  const banned = /santa claus|breakfast|phone rings|yellow hat|M M L J A R|odometer|captain is to|four digit number|girl is twice as old|spell out all the numbers|velophile|mary was working/i;
  for (const item of RIDDLES.slice(0, 222)) {
    assert.ok(!banned.test(item.question), `non-riddle imported question: ${item.question}`);
  }
});
