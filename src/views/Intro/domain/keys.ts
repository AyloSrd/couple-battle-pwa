import type { TKey } from './script';

export type TPoint = { x: number; y: number };

/** Opacity keys from [time, opacity] pairs. */
export const fade = (...pairs: Array<[number, number]>): TKey[] => pairs.map(([at, opacity]) => ({ at, opacity }));

/** Opacity and scale keys from [time, opacity, scale] triples. */
export const pop = (...triples: Array<[number, number, number]>): TKey[] =>
  triples.map(([at, opacity, scale]) => ({ at, opacity, scale }));

/** An element that is shown from `from` to `to`, fading (and growing) over `edge` seconds on each side. */
export const shown = (from: number, to: number, small: number, edge = 0.3): Array<[number, number, number]> => [
  [from - edge, 0, small],
  [from, 1, 1],
  [to, 1, 1],
  [to + edge, 0, small],
];

/** Opacity only: shown from `from` to `to`. */
export const visible = (from: number, to: number): TKey[] =>
  shown(from, to, 1).map(([at, opacity]) => ({ at, opacity }));

const EASE_STEPS = [0.25, 0.5, 0.75] as const;
const smooth = (f: number) => f * f * (3 - 2 * f);

/** Three keys between t0 and t1 on an ease-in-out curve: a travel that starts and stops gently. */
export const glide = (t0: number, t1: number, a: TPoint, b: TPoint): [TKey, TKey, TKey] => {
  const key = (f: number): TKey => ({
    at: t0 + (t1 - t0) * f,
    x: a.x + (b.x - a.x) * smooth(f),
    y: a.y + (b.y - a.y) * smooth(f),
  });
  return [key(EASE_STEPS[0]), key(EASE_STEPS[1]), key(EASE_STEPS[2])];
};

export const hold = (t0: number, t1: number, p: TPoint): TKey[] => [
  { at: t0, ...p },
  { at: t1, ...p },
];
