export type RiddleCategory =
  | 'classic'
  | 'wordplay'
  | 'logic'
  | 'nature'
  | 'everyday'
  | 'lateral';

export type RiddleSeed = readonly [
  question: string,
  answer: string,
  accepted: readonly string[],
  hint: string,
  category: RiddleCategory,
];

export type Riddle = {
  id: number;
  question: string;
  answer: string;
  accepted: string[];
  hint: string;
  category: RiddleCategory;
};
