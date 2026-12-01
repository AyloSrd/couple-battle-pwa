import { Mode } from '@/shared/game/domain/types';
import type { TScript } from './script';

// The four rows of the programme, top to bottom (design units).
const ROWS = [20, 118, 216, 314];

/** Ultime is explained by a still picture: a duration of 0 means nothing moves, so every track has one key. */
export const ultime: TScript = {
  mode: Mode.Ultime,
  duration: 0,
  stage: { w: 366, h: 420 },
  title: 'intro.ultime.title',
  alt: 'intro.ultime.alt',
  captions: ['intro.ultime.step1', 'intro.ultime.step2'],
  poster: 0,
  tracks: [
    { id: 'stage', keys: [{ at: 0, opacity: 1 }] },
    ...ROWS.map((y, index) => ({ id: `row.${index + 1}`, keys: [{ at: 0, x: 14, y }] })),
  ],
};
