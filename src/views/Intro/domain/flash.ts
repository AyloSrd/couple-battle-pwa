import { Mode } from '@/shared/game/domain/types';
import type { TKey, TScript, TTrack } from './script';

type TPoint = { x: number; y: number };

/** Opacity keys from [time, opacity] pairs. */
const fade = (...pairs: Array<[number, number]>): TKey[] => pairs.map(([at, opacity]) => ({ at, opacity }));

/** Opacity and scale keys from [time, opacity, scale] triples. */
const pop = (...triples: Array<[number, number, number]>): TKey[] =>
  triples.map(([at, opacity, scale]) => ({ at, opacity, scale }));

/** An element that is shown from `from` to `to`, fading (and growing) over `edge` seconds on each side. */
const shown = (from: number, to: number, small: number, edge = 0.3): Array<[number, number, number]> => [
  [from - edge, 0, small],
  [from, 1, 1],
  [to, 1, 1],
  [to + edge, 0, small],
];

/** Opacity only: shown from `from` to `to`. */
const visible = (from: number, to: number): TKey[] =>
  shown(from, to, 1).map(([at, opacity]) => ({ at, opacity }));

/** Two shows of the same element, in order. */
const twice = (a: [number, number], b: [number, number], small: number) =>
  pop(...shown(a[0], a[1], small), ...shown(b[0], b[1], small));

const EASE_STEPS = [0.25, 0.5, 0.75] as const;
const smooth = (f: number) => f * f * (3 - 2 * f);

/** Three keys between t0 and t1 on an ease-in-out curve: a travel that starts and stops gently. */
const glide = (t0: number, t1: number, a: TPoint, b: TPoint): TKey[] =>
  EASE_STEPS.map((f) => ({
    at: t0 + (t1 - t0) * f,
    x: a.x + (b.x - a.x) * smooth(f),
    y: a.y + (b.y - a.y) * smooth(f),
  }));

const hold = (t0: number, t1: number, p: TPoint): TKey[] => [
  { at: t0, ...p },
  { at: t1, ...p },
];

const avatar = (id: string, from: TPoint, to: TPoint): TTrack => ({
  id,
  keys: [...hold(0, 3.5, from), ...glide(3.5, 6, from, to), ...hold(6, END, to)],
});

// Phone stops: the centre, then each side's two seats.
const CENTRE = { x: 163, y: 176 };
const SCARLETT = { x: 108, y: 86 };
const HAZEL = { x: 108, y: 238 };
const DAVE = { x: 220, y: 86 };
const PIP = { x: 220, y: 238 };

const phoneKeys = (): TKey[] => [
  { at: 0, ...CENTRE, opacity: 0 },
  { at: 6.4, ...CENTRE, opacity: 0 },
  { at: 7, ...CENTRE, opacity: 1 },
  ...glide(7, 8, CENTRE, SCARLETT),
  ...hold(8, 12, SCARLETT),
  ...glide(12, 13, SCARLETT, HAZEL),
  ...hold(13, 17, HAZEL),
  ...glide(17, 18, HAZEL, SCARLETT),
  ...hold(18, 21.2, SCARLETT),
  ...glide(21.2, 22.2, SCARLETT, HAZEL),
  ...hold(22.2, 25.5, HAZEL),
  ...glide(25.5, 27, HAZEL, DAVE),
  ...hold(27, 31, DAVE),
  ...glide(31, 32, DAVE, PIP),
  ...hold(32, 36, PIP),
  { at: 37.2, ...PIP, opacity: 0 },
].map((key) => ({ opacity: 1, ...key }));

/** A vote chip: the picked one grows, the two others dim. */
const picked = (at: number): TKey[] => [
  { at, scale: 1 },
  { at: at + 0.6, scale: 1.18 },
];
const dimmed = (at: number): TKey[] => fade([at, 1], [at + 0.6, 0.4]);

const track = (id: string, keys: TKey[]): TTrack => ({ id, keys });

// Everything plays 30% faster ...
const PACE = 0.7;
// ... except the four moments a hush bubble is on screen: authoring-time
// windows, from the start of each bubble's fade-in to the end of its fade-out, keep their length.
const FULL_SPEED = [
  [10.6, 12.1],
  [15.6, 17.1],
  [20.1, 21.3],
  [24.4, 25.6],
] as const;

/** Authoring time (the 0 to 38.4 timetable) to played time: sped up everywhere but inside FULL_SPEED. */
const paced = (t: number): number =>
  PACE * t + (1 - PACE) * FULL_SPEED.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(t, to) - from), 0);

// The moment the last picture is complete: the animation plays once up to here and holds.
const END = 38.4;

const authored: TScript = {
  mode: Mode.Flash,
  duration: END,
  stage: { w: 366, h: 420 },
  title: 'intro.flash.title',
  alt: 'intro.flash.alt',
  captions: ['intro.flash.step1', 'intro.flash.step2', 'intro.flash.step3', 'intro.flash.step4', 'intro.flash.step5'],
  poster: 30,
  tracks: [
    track('stage', fade([0, 0], [1, 1])),
    avatar('scarlett', { x: 56, y: 150 }, { x: 34, y: 84 }),
    avatar('dave', { x: 118, y: 150 }, { x: 268, y: 84 }),
    avatar('hazel', { x: 184, y: 150 }, { x: 34, y: 236 }),
    avatar('pip', { x: 246, y: 150 }, { x: 268, y: 236 }),
    track('heart.otters', fade([3.5, 1], [4, 0])),
    track('heart.squirrels', fade([3.5, 1], [4, 0])),
    track('side.a', fade([5.4, 0], [6, 1])),
    track('side.b', fade([5.4, 0], [6, 1])),
    track('split', fade([5.4, 0], [6, 1])),
    track('phone', phoneKeys()),
    track('phone.q1', fade([16.8, 1], [17.2, 0], [25.4, 0], [25.8, 1])),
    track('phone.q2', fade([16.8, 0], [17.2, 1], [25.4, 1], [25.8, 0])),
    track('card.a1', pop(...shown(8.4, 10.2, 0.5))),
    track('card.b1', pop(...shown(13.4, 15.2, 0.5))),
    track('card.a2', pop(...shown(18.4, 19.7, 0.5))),
    track('card.b2', pop(...shown(22.6, 24, 0.5))),
    track('hush.a', twice([10.9, 11.8], [20.4, 21], 0.4)),
    track('hush.b', twice([15.9, 16.8], [24.7, 25.3], 0.4)),
    track('guess.1', pop(...shown(27.4, 30.8, 0.5))),
    track('guess.2', pop(...shown(32.6, 36, 0.5))),
    track('answer.1', visible(28.6, 30.8)),
    track('answer.2', visible(33.6, 36)),
    track('votes.1', visible(28.8, 30.8)),
    track('votes.2', visible(33.8, 36)),
    track('vote.1.exact', picked(29.3)),
    track('vote.1.close', dimmed(29.3)),
    track('vote.1.miss', dimmed(29.3)),
    track('vote.2.exact', dimmed(34.3)),
    track('vote.2.close', picked(34.3)),
    track('vote.2.miss', dimmed(34.3)),
    track('points.1', pop([30.2, 0, 0.6], [30.6, 1, 1])),
    track('points.2', pop([35.2, 0, 0.6], [35.6, 1, 1])),
    track('crown.scarlett', pop([37.4, 0, 0.5], [37.9, 1, 1])),
    track('crown.dave', pop([37.4, 0, 0.5], [37.9, 1, 1])),
    track('caption.1', fade([0, 1], [6, 1], [6.6, 0])),
    track('caption.2', fade([6, 0], [6.6, 1], [25.2, 1], [25.8, 0])),
    track('caption.3', fade([25.2, 0], [25.8, 1], [27.4, 1], [28, 0])),
    track('caption.4', fade([27.4, 0], [28, 1], [36, 1], [36.6, 0])),
    track('caption.5', fade([36, 0], [36.6, 1])),
  ],
};

export const flash: TScript = {
  ...authored,
  duration: paced(authored.duration),
  poster: paced(authored.poster),
  tracks: authored.tracks.map((t) => ({ ...t, keys: t.keys.map((key) => ({ ...key, at: paced(key.at) })) })),
};
