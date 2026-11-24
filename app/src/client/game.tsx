import './index.css';

import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import type { AttemptRecord } from '../shared/api';
import { useGame } from './hooks/useGame';

const closenessTone = (value: number): string => {
  if (value >= 80) return 'text-emerald-700';
  if (value >= 60) return 'text-amber-700';
  if (value >= 35) return 'text-orange-700';
  return 'text-stone-500';
};

const closenessBar = (value: number): string => {
  if (value >= 80) return 'bg-emerald-500';
  if (value >= 60) return 'bg-amber-500';
  if (value >= 35) return 'bg-orange-400';
  return 'bg-stone-400';
};

const Attempt = ({ attempt, index }: { attempt: AttemptRecord; index: number }) => (
  <li className="rounded-xl border border-stone-200 bg-white/70 px-3 py-2">
    <div className="flex items-baseline justify-between gap-3">
      <p className="min-w-0 truncate text-sm text-stone-800">
        <span className="mr-2 text-xs text-stone-400">{index + 1}.</span>
        {attempt.text}
      </p>
      <span className={`text-xs font-bold ${closenessTone(attempt.closeness)}`}>
        {attempt.closeness} %
      </span>
    </div>
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
      <div
        className={`h-full rounded-full ${closenessBar(attempt.closeness)}`}
        style={{ width: `${Math.max(attempt.closeness, 2)}%` }}
      />
    </div>
  </li>
);

const App = () => {
  const {
    init,
    attempts,
    solved,
    finished,
    answer,
    score,
    streak,
    hint,
    leaderboard,
    loading,
    busy,
    error,
    guess,
    share,
  } = useGame();

  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [finished]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f1e3] text-stone-500">
        <p className="animate-pulse text-sm uppercase tracking-[0.3em]">
          Opening the riddle book…
        </p>
      </main>
    );
  }

  if (error || !init) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f1e3] px-6 text-center">
        <div className="max-w-sm space-y-2">
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            The page is blank
          </h1>
          <p className="text-sm text-stone-600">{error ?? 'Unknown error'}</p>
        </div>
      </main>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const accepted = await guess(input);
    if (accepted) setInput('');
  };

  return (
    <main className="min-h-screen bg-[#f7f1e3] px-4 py-6 text-stone-900">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <header className="flex items-start justify-between gap-3 border-b border-stone-300 pb-3">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.35em] text-amber-800">
              One riddle a day
            </p>
            <h1 className="font-serif text-3xl font-black tracking-tight">
              Daily Riddler
            </h1>
            <p className="text-sm text-stone-500">
              Riddle #{init.puzzleNumber} · {init.date}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-800/30 bg-amber-100/60 px-3 py-2 text-center">
            <p className="text-[0.6rem] uppercase tracking-widest text-amber-900/70">
              Streak
            </p>
            <p className="text-2xl font-bold text-amber-900">{streak}</p>
          </div>
        </header>

        <section className="rounded-3xl border border-stone-300 bg-white/70 p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[0.6rem] uppercase tracking-widest text-stone-600">
              {init.category}
            </span>
            <span className="text-xs text-stone-500">
              {attempts.length}/{init.maxAttempts} tries
            </span>
          </div>
          <p className="font-serif text-xl leading-snug text-stone-900">
            {init.question}
          </p>
        </section>

        {!finished && (
          <form onSubmit={(event) => void submit(event)} className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your answer…"
              maxLength={120}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-amber-700"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-2xl bg-stone-900 px-4 py-3 text-sm font-bold text-amber-50 transition enabled:hover:bg-stone-700 disabled:opacity-40"
            >
              {busy ? '…' : 'Guess'}
            </button>
          </form>
        )}

        {attempts.length > 0 && (
          <section aria-live="polite">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-stone-500">
              Your attempts
            </h2>
            <ul className="space-y-2">
              {attempts.map((attempt, index) => (
                <Attempt
                  key={`${attempt.text}-${index}`}
                  attempt={attempt}
                  index={index}
                />
              ))}
            </ul>
          </section>
        )}

        {hint && !finished && (
          <section role="status" aria-live="polite" className="rounded-2xl border border-amber-700/20 bg-amber-100/60 p-3">
            <p className="text-[0.65rem] uppercase tracking-widest text-amber-900/70">
              Hint
            </p>
            <p className="text-sm text-amber-950">{hint}</p>
          </section>
        )}

        {finished && (
          <section role="status" aria-live="polite" className="rounded-3xl border border-amber-800/30 bg-gradient-to-br from-amber-100 to-orange-100 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.3em] text-amber-900/70">
                  {solved ? 'Riddle solved' : 'The answer was'}
                </p>
                <p className="font-serif text-2xl font-bold text-stone-900">
                  {answer ?? '—'}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {solved
                    ? `Solved in ${attempts.length} ${attempts.length === 1 ? 'try' : 'tries'}.`
                    : 'A new riddle opens tomorrow.'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[0.6rem] uppercase tracking-widest text-stone-500">
                  Score
                </p>
                <p className="text-2xl font-black text-amber-900">{score}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void share()}
              disabled={busy}
              className="mt-3 w-full rounded-2xl border border-amber-900/30 bg-white/60 px-3 py-3 text-sm font-bold text-amber-950 transition enabled:hover:bg-white disabled:opacity-40"
            >
              Post result as a comment
            </button>
          </section>
        )}

        <section className="rounded-3xl border border-stone-300 bg-white/50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500">
              Today&apos;s solvers
            </h2>
            <span className="text-[0.6rem] uppercase tracking-widest text-stone-400">
              Top 10
            </span>
          </div>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-stone-500">
              No one has solved it yet. Be the first.
            </p>
          ) : (
            <ol className="space-y-1.5">
              {leaderboard.map((entry) => (
                <li
                  key={`${entry.rank}-${entry.username}`}
                  className={`flex items-center justify-between rounded-xl px-2 py-1.5 text-sm ${
                    entry.username === init.username
                      ? 'bg-amber-100/70 text-amber-950'
                      : 'text-stone-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-4 text-right text-xs text-stone-400">
                      {entry.rank}
                    </span>
                    <span className="font-medium">{entry.username}</span>
                  </span>
                  <span className="text-xs text-stone-500">
                    {entry.attempts} {entry.attempts === 1 ? 'try' : 'tries'} ·{' '}
                    {entry.score}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <details className="rounded-2xl border border-stone-300 bg-white/40 px-3 py-2 text-sm text-stone-600">
          <summary className="cursor-pointer text-xs font-bold uppercase tracking-widest text-stone-500">
            How to play
          </summary>
          <p className="mt-2 text-xs leading-relaxed">
            Read today&apos;s riddle and write your answer. You have five tries.
            After each guess you get a closeness score from 0 to 100: exact and
            synonymous answers score highest, typos still get credit. A hint
            appears after two tries. Everyone gets the same riddle each day.
          </p>
        </details>
      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
