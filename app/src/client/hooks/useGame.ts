import { useCallback, useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import { telemetry } from '@devvit/analytics/client/reddit';
import type {
  AttemptRecord,
  ErrorResponse,
  GuessResponse,
  InitResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  ShareResponse,
} from '../../shared/api';
import { shareText } from '../../shared/share';

const readError = (data: unknown): string => {
  if (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof (data as ErrorResponse).message === 'string'
  ) {
    return (data as ErrorResponse).message;
  }
  return 'Something went wrong';
};

export const useGame = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void telemetry.appReady().catch(() => undefined);
    void telemetry.startJourney().catch(() => undefined);
  }, []);

  const loadLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) return;
      const data = (await res.json()) as LeaderboardResponse;
      setLeaderboard(data.entries);
    } catch {
      // Decorative panel; the game remains playable.
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        const data = (await res.json()) as InitResponse | ErrorResponse;
        if (!res.ok) {
          setError(readError(data));
          return;
        }
        const payload = data as InitResponse;
        setInit(payload);
        setAttempts(payload.attempts);
        setSolved(payload.solved);
        setFinished(
          payload.solved || payload.attempts.length >= payload.maxAttempts
        );
        setScore(payload.score);
        setStreak(payload.streak);
        setHint(payload.hint);
        setAnswer(payload.answer ?? null);
        setLeaderboard(payload.leaderboard);
      } catch {
        setError('Could not reach the riddle. Try refreshing.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const guess = useCallback(
    async (text: string) => {
      if (!init || busy || solved || finished) return false;
      const value = text.trim();
      if (!value) {
        showToast('Write an answer first');
        return false;
      }
      setBusy(true);
      try {
        const res = await fetch('/api/guess', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer: value }),
        });
        const data = (await res.json()) as GuessResponse | ErrorResponse;
        if (!res.ok) {
          showToast(readError(data));
          return false;
        }
        const result = data as GuessResponse;
        setAttempts((prev) => [
          ...prev,
          { text: value, closeness: result.closeness },
        ]);
        void telemetry
          .progress({
            progress: Math.min(result.attempts / init.maxAttempts, 1),
            action: 'guess',
          })
          .catch(() => undefined);
        setScore(result.score);
        setStreak(result.streak);
        setHint(result.hint);
        if (result.solved) {
          setSolved(true);
          setFinished(true);
          setAnswer(result.answer ?? null);
          showToast(`Solved in ${result.attempts}!`);
          void telemetry
            .endJourney({
              complete: true,
              game: { win: true, score: result.score },
            })
            .catch(() => undefined);
          void loadLeaderboard();
          return true;
        }
        if (result.attempts >= init.maxAttempts) {
          setFinished(true);
          setAnswer(result.answer ?? null);
          showToast('Out of attempts. A new riddle comes tomorrow.');
          void telemetry
            .endJourney({
              complete: true,
              game: { win: false, score: 0 },
            })
            .catch(() => undefined);
        }
        return false;
      } catch {
        showToast('Network error. Try again.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [init, busy, solved, finished, loadLeaderboard]
  );

  const share = useCallback(async () => {
    if (!init || !finished || busy) return;
    setBusy(true);
    try {
      const text = shareText(
        init.puzzleNumber,
        attempts.length,
        solved,
        attempts.map((attempt) => attempt.closeness)
      );
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as ShareResponse | ErrorResponse;
      if (!res.ok) {
        showToast(readError(data));
        return;
      }
      showToast((data as ShareResponse).message);
      void telemetry
        .interaction({ action: 'share_result' })
        .catch(() => undefined);
    } catch {
      showToast('Could not post the result');
    } finally {
      setBusy(false);
    }
  }, [init, finished, busy, attempts, solved]);

  return {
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
  } as const;
};
