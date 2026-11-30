import { Mode } from '@/shared/game/domain/types';
import { fade, glide, hold, pop } from './keys';
import type { TKey, TScript, TTrack } from './script';

const track = (id: string, keys: TKey[]): TTrack => ({ id, keys });

// Phone stops: the top (resting, with the question), then each couple's row.
const TOP = { x: 40, y: 14 };
const DUO1 = { x: 163, y: 122 };
const DUO2 = { x: 163, y: 278 };

const phoneKeys = (): TKey[] =>
  [
    { at: 0, ...TOP, opacity: 0 },
    { at: 0.8, ...TOP, opacity: 0 },
    { at: 1.2, ...TOP, opacity: 1 },
    { at: 10.2, ...TOP },
    ...glide(10.2, 11, TOP, DUO1),
    ...hold(11, 13.6, DUO1),
    ...glide(13.6, 14.4, DUO1, DUO2),
    ...hold(14.4, 17.5, DUO2),
    { at: 18, ...DUO2, opacity: 0 },
  ].map((key) => ({ opacity: 1, ...key }));

// Everyone points at the same instant: that is the rule being shown.
const pointing = () => pop([7.5, 0, 0.4], [7.9, 1, 1], [17.5, 1, 1], [18, 0, 0.4]);

export const dilemma: TScript = {
  mode: Mode.Dilemma,
  duration: 20,
  stage: { w: 366, h: 420 },
  title: 'intro.dilemma.title',
  alt: 'intro.dilemma.alt',
  captions: ['intro.dilemma.step1', 'intro.dilemma.step2', 'intro.dilemma.step3', 'intro.dilemma.step4'],
  poster: 12.6,
  tracks: [
    track('stage', fade([0, 0], [0.6, 1])),
    track('scarlett', hold(0, 20, { x: 44, y: 130 })),
    track('dave', hold(0, 20, { x: 252, y: 130 })),
    track('hazel', hold(0, 20, { x: 44, y: 286 })),
    track('pip', hold(0, 20, { x: 252, y: 286 })),
    track('phone', phoneKeys()),
    track('card', pop([1.4, 0, 0.5], [1.8, 1, 1], [17.5, 1, 1], [18, 0, 0.5])),
    track('count.3', pop([5, 0, 0.5], [5.2, 1, 1], [5.7, 1, 1], [5.8, 0, 1.3])),
    track('count.2', pop([5.8, 0, 0.5], [6, 1, 1], [6.5, 1, 1], [6.6, 0, 1.3])),
    track('count.1', pop([6.6, 0, 0.5], [6.8, 1, 1], [7.3, 1, 1], [7.4, 0, 1.3])),
    track('point.scarlett', pointing()),
    track('point.dave', pointing()),
    track('point.hazel', pointing()),
    track('point.pip', pointing()),
    track('panel.1', fade([10.2, 0], [10.6, 1], [13.6, 1], [14, 0])),
    track('panel.2', fade([13.8, 0], [14.2, 1], [17.3, 1], [17.7, 0])),
    track('verdict.1', pop([12, 0, 0.6], [12.4, 1, 1])),
    track('verdict.2', pop([15.4, 0, 0.6], [15.8, 1, 1])),
    track('crown.scarlett', pop([18.6, 0, 0.5], [19, 1, 1])),
    track('crown.dave', pop([18.6, 0, 0.5], [19, 1, 1])),
    track('caption.1', fade([0, 1], [4, 1], [4.6, 0])),
    track('caption.2', fade([4, 0], [4.6, 1], [9.6, 1], [10.2, 0])),
    track('caption.3', fade([9.6, 0], [10.2, 1], [17.1, 1], [17.7, 0])),
    track('caption.4', fade([17.1, 0], [17.7, 1])),
  ],
};
