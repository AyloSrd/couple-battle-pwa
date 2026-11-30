import { describe, expect, it } from 'vitest';
import { flash } from './flash';
import { at, propsOf, stepAt, stepStart, type TScript, type TTrack } from './script';

const PACE = 0.7;
const FULL_SPEED = [
  [10.6, 12.1],
  [15.6, 17.1],
  [20.1, 21.3],
  [24.4, 25.6],
] as const;
const paced = (t: number) =>
  PACE * t + (1 - PACE) * FULL_SPEED.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(t, to) - from), 0);

const move: TTrack = {
  id: 'move',
  keys: [
    { at: 2, x: 10, y: 100, opacity: 0, scale: 1 },
    { at: 4, x: 50, y: 60, opacity: 1, scale: 2 },
    { at: 8, x: 50, y: 0, opacity: 0.5, scale: 2 },
  ],
};

describe('at()', () => {
  it('returns the exact value at a key', () => {
    expect(at(move, 2)).toEqual({ x: 10, y: 100, opacity: 0, scale: 1 });
    expect(at(move, 4)).toEqual({ x: 50, y: 60, opacity: 1, scale: 2 });
    expect(at(move, 8)).toEqual({ x: 50, y: 0, opacity: 0.5, scale: 2 });
  });

  it('interpolates in a straight line between two keys', () => {
    const mid = at(move, 3);
    expect(mid.x).toBeCloseTo(30);
    expect(mid.y).toBeCloseTo(80);
    expect(mid.opacity).toBeCloseTo(0.5);
    expect(mid.scale).toBeCloseTo(1.5);
    const quarter = at(move, 3.5);
    expect(quarter.x).toBeCloseTo(40);
    expect(quarter.opacity).toBeCloseTo(0.75);
  });

  it('uses the right segment when there are more than two keys', () => {
    const p = at(move, 6);
    expect(p.x).toBeCloseTo(50);
    expect(p.y).toBeCloseTo(30);
    expect(p.opacity).toBeCloseTo(0.75);
    expect(p.scale).toBeCloseTo(2);
  });

  it('is clamped before the first key and after the last', () => {
    expect(at(move, 0)).toEqual({ x: 10, y: 100, opacity: 0, scale: 1 });
    expect(at(move, -5)).toEqual({ x: 10, y: 100, opacity: 0, scale: 1 });
    expect(at(move, 100)).toEqual({ x: 50, y: 0, opacity: 0.5, scale: 2 });
  });

  it('defaults the properties a track does not animate: x 0, y 0, opacity 1, scale 1', () => {
    const fade: TTrack = { id: 'fade', keys: [{ at: 0, opacity: 0 }, { at: 1, opacity: 1 }] };
    expect(at(fade, 0.5)).toEqual({ x: 0, y: 0, opacity: 0.5, scale: 1 });
    const grow: TTrack = { id: 'grow', keys: [{ at: 1, scale: 1 }, { at: 3, scale: 3 }] };
    expect(at(grow, 2)).toEqual({ x: 0, y: 0, opacity: 1, scale: 2 });
    const spot: TTrack = { id: 'spot', keys: [{ at: 0, x: 5, y: 7 }, { at: 10, x: 15, y: 7 }] };
    expect(at(spot, 5)).toEqual({ x: 10, y: 7, opacity: 1, scale: 1 });
  });

  it('a track with one key is that key everywhere', () => {
    const one: TTrack = { id: 'one', keys: [{ at: 3, opacity: 0.4 }] };
    expect(at(one, 0).opacity).toBe(0.4);
    expect(at(one, 3).opacity).toBe(0.4);
    expect(at(one, 9).opacity).toBe(0.4);
  });
});

describe('propsOf()', () => {
  it('lists exactly the animated properties', () => {
    expect([...propsOf(move)].sort()).toEqual(['opacity', 'scale', 'x', 'y']);
    expect([...propsOf({ id: 'a', keys: [{ at: 0, opacity: 0 }, { at: 1, opacity: 1 }] })]).toEqual(['opacity']);
    expect([...propsOf({ id: 'b', keys: [{ at: 0, opacity: 0, scale: 1 }, { at: 1, opacity: 1, scale: 2 }] })].sort()).toEqual([
      'opacity',
      'scale',
    ]);
    expect([...propsOf({ id: 'c', keys: [{ at: 0, x: 1, y: 2 }, { at: 1, x: 3, y: 4 }] })].sort()).toEqual(['x', 'y']);
  });

  it('lists a property once, however many keys carry it', () => {
    expect(propsOf({ id: 'd', keys: [{ at: 0, scale: 1 }, { at: 1, scale: 2 }, { at: 2, scale: 3 }] })).toHaveLength(1);
  });
});

const tiny: TScript = {
  mode: 'flash',
  duration: 10,
  stage: { w: 100, h: 100 },
  title: 'intro.flash.title',
  alt: 'intro.flash.alt',
  captions: ['intro.flash.step1', 'intro.flash.step2', 'intro.flash.step3'],
  poster: 1,
  tracks: [
    { id: 'caption.1', keys: [{ at: 0, opacity: 1 }, { at: 4, opacity: 1 }, { at: 5, opacity: 0 }, { at: 10, opacity: 0 }] },
    { id: 'caption.2', keys: [{ at: 0, opacity: 0 }, { at: 4, opacity: 0 }, { at: 5, opacity: 1 }, { at: 8, opacity: 1 }, { at: 9, opacity: 0 }, { at: 10, opacity: 0 }] },
    { id: 'caption.3', keys: [{ at: 0, opacity: 0 }, { at: 8, opacity: 0 }, { at: 9, opacity: 1 }, { at: 10, opacity: 1 }] },
  ],
};

describe('stepStart()', () => {
  it('is the time of the first key at full opacity of that caption', () => {
    expect(stepStart(tiny, 1)).toBe(0);
    expect(stepStart(tiny, 2)).toBe(5);
    expect(stepStart(tiny, 3)).toBe(9);
  });

  it('on the Flash script: step 1 starts at 0, the others at the paced moments of the storyboard', () => {
    expect(stepStart(flash, 1)).toBe(0);
    [6.6, 25.8, 28, 36.6].forEach((authored, i) => {
      expect(stepStart(flash, i + 2)).toBeCloseTo(paced(authored), 6);
    });
  });
});

describe('stepAt()', () => {
  it('is the caption showing at time t', () => {
    expect(stepAt(tiny, 2)).toBe(1);
    expect(stepAt(tiny, 6)).toBe(2);
    expect(stepAt(tiny, 9.5)).toBe(3);
  });

  it('inside a cross-fade, the one that is stronger; on an exact tie, the lower number', () => {
    expect(stepAt(tiny, 4.2)).toBe(1);
    expect(stepAt(tiny, 4.8)).toBe(2);
    expect(stepAt(tiny, 4.5)).toBe(1);
    expect(stepAt(tiny, 8.5)).toBe(2);
    expect(stepAt(tiny, 8.9)).toBe(3);
  });

  it('on the Flash script: 1 to 5 at the five caption moments', () => {
    [3, 15, 26.6, 32, 38].forEach((authored, i) => {
      expect(stepAt(flash, paced(authored))).toBe(i + 1);
    });
  });

  it('on the Flash script: the held end is step 5', () => {
    expect(stepAt(flash, flash.duration)).toBe(5);
  });

  it('inside a Flash cross-fade, it is one of the two neighbours', () => {
    for (const [authored, low] of [[6.3, 1], [25.5, 2], [27.7, 3], [36.3, 4]] as const) {
      expect([low, low + 1]).toContain(stepAt(flash, paced(authored)));
    }
  });
});
