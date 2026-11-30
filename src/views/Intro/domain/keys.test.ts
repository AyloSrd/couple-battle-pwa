import { describe, expect, it } from 'vitest';
import { fade, glide, hold, pop, shown, visible } from './keys';

const POINT_A = { x: 10, y: 20 };
const POINT_B = { x: 110, y: 220 };

describe('fade', () => {
  it('turns [time, opacity] pairs into opacity keys, in order', () => {
    expect(fade([0, 0], [0.6, 1])).toEqual([
      { at: 0, opacity: 0 },
      { at: 0.6, opacity: 1 },
    ]);
  });

  it('gives no keys for no pairs', () => {
    expect(fade()).toEqual([]);
  });
});

describe('pop', () => {
  it('turns [time, opacity, scale] triples into opacity and scale keys, in order', () => {
    expect(pop([1.4, 0, 0.5], [1.8, 1, 1])).toEqual([
      { at: 1.4, opacity: 0, scale: 0.5 },
      { at: 1.8, opacity: 1, scale: 1 },
    ]);
  });

  it('gives no keys for no triples', () => {
    expect(pop()).toEqual([]);
  });
});

describe('shown', () => {
  it('fades in before `from`, holds until `to`, fades out after, over 0.3 s by default', () => {
    const triples = shown(2, 5, 0.5);
    expect(triples).toHaveLength(4);
    expect(triples[0]![0]).toBeCloseTo(1.7, 9);
    expect(triples[0]!.slice(1)).toEqual([0, 0.5]);
    expect(triples[1]).toEqual([2, 1, 1]);
    expect(triples[2]).toEqual([5, 1, 1]);
    expect(triples[3]![0]).toBeCloseTo(5.3, 9);
    expect(triples[3]!.slice(1)).toEqual([0, 0.5]);
  });

  it('takes the edge length as a fourth argument', () => {
    const triples = shown(2, 5, 0.4, 1);
    expect(triples.map(([time]) => time)).toEqual([1, 2, 5, 6]);
    expect(triples.map(([, opacity]) => opacity)).toEqual([0, 1, 1, 0]);
    expect(triples.map(([, , scale]) => scale)).toEqual([0.4, 1, 1, 0.4]);
  });
});

describe('visible', () => {
  it('is `shown` with opacity only (no scale), over 0.3 s edges', () => {
    const keys = visible(2, 5);
    expect(keys).toHaveLength(4);
    expect(keys.map((key) => key.opacity)).toEqual([0, 1, 1, 0]);
    expect(keys[0]!.at).toBeCloseTo(1.7, 9);
    expect(keys[1]!.at).toBe(2);
    expect(keys[2]!.at).toBe(5);
    expect(keys[3]!.at).toBeCloseTo(5.3, 9);
    for (const key of keys) expect(Object.keys(key).sort()).toEqual(['at', 'opacity']);
  });
});

describe('glide', () => {
  it('gives three keys strictly between t0 and t1, in order, with x and y only', () => {
    const keys = glide(10, 14, POINT_A, POINT_B);
    expect(keys).toHaveLength(3);
    expect(keys.map((key) => key.at)).toEqual([11, 12, 13]);
    for (const key of keys) expect(Object.keys(key).sort()).toEqual(['at', 'x', 'y']);
  });

  it('passes through the middle at the half way time, and goes monotonically from a to b', () => {
    const [first, middle, last] = glide(0, 4, POINT_A, POINT_B) as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
    expect(middle.x).toBeCloseTo(60, 9);
    expect(middle.y).toBeCloseTo(120, 9);
    expect(first.x).toBeGreaterThan(POINT_A.x);
    expect(first.x).toBeLessThan(middle.x);
    expect(last.x).toBeGreaterThan(middle.x);
    expect(last.x).toBeLessThan(POINT_B.x);
    expect(first.y).toBeLessThan(middle.y);
    expect(last.y).toBeGreaterThan(middle.y);
  });

  it('eases: a quarter of the way in it has covered less than a quarter of the distance, and more than three quarters at the last key', () => {
    const [first, , last] = glide(0, 4, POINT_A, POINT_B) as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
    expect(first.x - POINT_A.x).toBeLessThan(25);
    expect(last.x - POINT_A.x).toBeGreaterThan(75);
    expect(first.x - POINT_A.x).toBeCloseTo(100 * (0.25 * 0.25 * (3 - 2 * 0.25)), 9);
  });

  it('works with a decreasing coordinate', () => {
    const keys = glide(0, 1, POINT_B, POINT_A);
    expect(keys[0]!.x).toBeLessThan(POINT_B.x);
    expect(keys[2]!.x).toBeGreaterThan(POINT_A.x);
    expect(keys[1]!.y).toBeCloseTo(120, 9);
  });
});

describe('hold', () => {
  it('gives two keys, at t0 and t1, both at the point', () => {
    expect(hold(3, 7, POINT_A)).toEqual([
      { at: 3, x: 10, y: 20 },
      { at: 7, x: 10, y: 20 },
    ]);
  });
});
