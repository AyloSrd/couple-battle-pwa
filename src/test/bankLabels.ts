/**
 * The editorial labels of the question bank. Every row of `src/data/questions.*.json` carries a `theme` and a `difficulty`; the game
 * does not read them (the question schema drops them), so the only thing that holds them coherent is the bank tests, through this file.
 */
export const BANK_THEMES = [
  'homeDaily',
  'foodDrinks',
  'travel',
  'workAmbition',
  'hobbies',
  'goingOut',
  'money',
  'childhood',
  'personality',
  'dreams',
  'loveIntimacy',
  'random',
] as const;
export const BANK_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

/** A bank row as the JSON file holds it, before any schema. */
export type TRawRow = Record<string, unknown>;

export const isBankTheme = (value: unknown): boolean => (BANK_THEMES as readonly unknown[]).includes(value);
export const isBankDifficulty = (value: unknown): boolean => (BANK_DIFFICULTIES as readonly unknown[]).includes(value);

/** What the other languages must repeat from French, row by row: id, theme, difficulty, type, number of choice options. */
export const labelShape = (row: TRawRow): unknown[] => [row['id'], row['theme'], row['difficulty'], row['type'], Array.isArray(row['options']) ? row['options'].length : 0];
