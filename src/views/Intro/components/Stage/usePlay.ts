import { useEffect, useRef, type RefObject } from 'react';
import { at, type TScript, type TTrack } from '../../domain/script';
import { poseStyle } from './Track';

/** One frame per key, plus the first key at offset 0 and the last at offset 1 when they are missing. */
function framesOf(track: TTrack, script: TScript): Keyframe[] {
  const frame = (offset: number, time: number): Keyframe => ({
    ...poseStyle(track, at(track, time), script.stage),
    offset, // after the spread: CSSProperties has its own `offset`
    easing: 'linear',
  });
  const keys = track.keys.map((key) => frame(key.at / script.duration, key.at));
  const first = track.keys[0]!;
  const last = track.keys[track.keys.length - 1]!;
  return [
    ...(first.at > 0 ? [frame(0, first.at)] : []),
    ...keys,
    ...(last.at < script.duration ? [frame(1, last.at)] : []),
  ];
}

/**
 * Plays the storyboard: one `element.animate` per track, played once, on the element carrying its
 * `data-track`. The browser's animation clock is the external system. The picture holds on the last
 * step (`fill: 'forwards'`); cleanup cancels every animation.
 * Returns the clock: `now()` in seconds (at most the duration), and `seek()` to jump every animation (they keep playing).
 */
export function usePlay(root: RefObject<HTMLElement | null>, script: TScript, moving: boolean) {
  const playing = useRef<Animation[]>([]);

  useEffect(() => {
    const container = root.current;
    if (!moving || !container) return;
    const animations = script.tracks.flatMap((track) => {
      const element = container.querySelector(`[data-track="${track.id}"]`);
      if (!element) return [];
      return [element.animate(framesOf(track, script), { duration: script.duration * 1000, iterations: 1, fill: 'forwards' })];
    });
    playing.current = animations;
    return () => {
      animations.forEach((animation) => animation.cancel());
      playing.current = [];
    };
  }, [root, script, moving]);

  const now = () => {
    const first = playing.current[0];
    return first ? Math.min(Number(first.currentTime ?? 0) / 1000, script.duration) : 0;
  };
  const seek = (seconds: number) => {
    playing.current.forEach((animation) => {
      animation.currentTime = seconds * 1000;
    });
  };
  return { now, seek };
}
