import type { TStringKey } from '@/shared/i18n/domain/types';
import type { TMode } from '@/shared/game/domain/types';

export type TIntroKey = Extract<TStringKey, `intro.${string}`>;
/** One keyframe of a track. `at` is in seconds; x, y are the element's top-left corner in stage units. */
export type TKey = { at: number; x?: number; y?: number; opacity?: number; scale?: number };
export type TTrack = { id: string; keys: TKey[] };
export type TPose = { x: number; y: number; opacity: number; scale: number };
export type TProp = 'x' | 'y' | 'opacity' | 'scale';
export type TScript = {
  mode: TMode;
  duration: number; // seconds
  stage: { w: number; h: number }; // design units
  title: TIntroKey;
  alt: TIntroKey;
  captions: TIntroKey[]; // in order; caption N is animated by the track `caption.N` (1-based)
  tracks: TTrack[];
  poster: number; // seconds: the moment shown when nothing moves
};

const PROPS: readonly TProp[] = ['x', 'y', 'opacity', 'scale'];
const DEFAULTS: TPose = { x: 0, y: 0, opacity: 1, scale: 1 };

/** The properties a track animates: those present in its keys. */
export function propsOf(track: TTrack): ReadonlyArray<TProp> {
  return PROPS.filter((prop) => track.keys.some((key) => key[prop] !== undefined));
}

/** Pose of a track at time t: straight-line interpolation between its keys, clamped to the first and last key. */
export function at(track: TTrack, t: number): TPose {
  const { keys } = track;
  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  const next = keys.findIndex((key) => key.at >= t);
  if (t <= first.at || next < 0) return poseOf(t <= first.at ? first : last);
  const to = keys[next]!;
  const from = keys[next - 1]!;
  const f = (t - from.at) / (to.at - from.at);
  const a = poseOf(from);
  const b = poseOf(to);
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    opacity: a.opacity + (b.opacity - a.opacity) * f,
    scale: a.scale + (b.scale - a.scale) * f,
  };
}

function poseOf(key: TKey): TPose {
  return {
    x: key.x ?? DEFAULTS.x,
    y: key.y ?? DEFAULTS.y,
    opacity: key.opacity ?? DEFAULTS.opacity,
    scale: key.scale ?? DEFAULTS.scale,
  };
}

/** Time in seconds of the first key of `caption.<step>` (1-based) whose opacity is 1. */
export function stepStart(script: TScript, step: number): number {
  const track = script.tracks.find((candidate) => candidate.id === `caption.${step}`);
  return track?.keys.find((key) => key.opacity === 1)?.at ?? 0;
}

/** The 1-based step whose caption is the most visible at time t (the lower number wins a tie). */
export function stepAt(script: TScript, t: number): number {
  let best = 1;
  let strongest = -1;
  script.captions.forEach((_, index) => {
    const track = script.tracks.find((candidate) => candidate.id === `caption.${index + 1}`);
    const opacity = track ? at(track, t).opacity : 0;
    if (opacity > strongest) {
      strongest = opacity;
      best = index + 1;
    }
  });
  return best;
}
