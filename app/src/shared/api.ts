import type { RiddleCategory } from './riddles/types';

export type AttemptRecord = {
  text: string;
  closeness: number;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  attempts: number;
};

export type InitResponse = {
  type: 'init';
  date: string;
  puzzleNumber: number;
  username: string;
  question: string;
  category: RiddleCategory;
  maxAttempts: number;
  attempts: AttemptRecord[];
  solved: boolean;
  score: number;
  streak: number;
  hint: string | null;
  answer?: string;
  leaderboard: LeaderboardEntry[];
};

export type GuessRequest = {
  answer: string;
};

export type GuessResponse = {
  type: 'guess';
  closeness: number;
  solved: boolean;
  attempts: number;
  score: number;
  streak: number;
  hint: string | null;
  answer?: string;
  message?: string;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  entries: LeaderboardEntry[];
};

export type ShareRequest = {
  text: string;
};

export type ShareResponse = {
  type: 'share';
  shared: boolean;
  message: string;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
