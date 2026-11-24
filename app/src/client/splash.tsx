import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import type { InitResponse } from '../shared/api';

const Splash = () => {
  const [init, setInit] = useState<InitResponse | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) return;
        setInit((await res.json()) as InitResponse);
      } catch {
        // The splash still lets the player open the game.
      }
    };
    void load();
  }, []);

  const solved = init?.solved === true;
  const used = init?.attempts.length ?? 0;

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#f7f1e3] px-4 py-5 text-stone-900">
      <div className="flex items-center justify-between">
        <p className="text-[0.6rem] uppercase tracking-[0.35em] text-amber-800">
          One riddle a day
        </p>
        {init && (
          <p className="rounded-full border border-amber-800/30 bg-amber-100/60 px-3 py-1 text-xs font-bold text-amber-900">
            {init.streak} day streak
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 py-5">
        <div>
          <h1 className="font-serif text-4xl font-black tracking-tight">
            Daily Riddler
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {init
              ? `Riddle #${init.puzzleNumber} · ${init.date}`
              : 'A new riddle every day'}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-300 bg-white/60 p-3">
          <p className="text-[0.6rem] uppercase tracking-widest text-stone-500">
            Today&apos;s category
          </p>
          <p className="font-serif text-lg capitalize text-stone-800">
            {init?.category ?? 'riddle'}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-stone-600">
          Read the riddle, write your answer and get a closeness score. Five
          tries, one hint, and a new riddle every day.
        </p>

        {init && (solved || used > 0) && (
          <p className="text-xs uppercase tracking-widest text-stone-500">
            {solved
              ? `Solved in ${used} ${used === 1 ? 'try' : 'tries'}`
              : `${used} of ${init.maxAttempts} tries used`}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        className="w-full rounded-2xl bg-stone-900 px-4 py-3 text-sm font-bold text-amber-50 transition hover:bg-stone-700"
      >
        {solved ? 'See today\'s answer' : 'Read today\'s riddle'}
      </button>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
