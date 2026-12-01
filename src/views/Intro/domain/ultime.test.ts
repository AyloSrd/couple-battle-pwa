import { describe, expect, it } from 'vitest';
import { en } from '@/data/strings.en';
import { es } from '@/data/strings.es';
import { fr } from '@/data/strings.fr';
import { it as italian } from '@/data/strings.it';
import { at, propsOf, type TTrack } from './script';
import { ultime } from './ultime';

const TRACK_IDS = ['stage', 'row.1', 'row.2', 'row.3', 'row.4'];
const ROW_Y = [20, 118, 216, 314];

const track = (id: string): TTrack => {
  const found = ultime.tracks.find((t) => t.id === id);
  if (!found) throw new Error(`no track ${id}`);
  return found;
};

describe('ultime script: shape', () => {
  it('has the expected header: a still picture (duration 0)', () => {
    expect(ultime.mode).toBe('ultime');
    expect(ultime.duration).toBe(0);
    expect(ultime.poster).toBe(0);
    expect(ultime.stage).toEqual({ w: 366, h: 420 });
    expect(ultime.title).toBe('intro.ultime.title');
    expect(ultime.alt).toBe('intro.ultime.alt');
    expect(ultime.captions).toEqual(['intro.ultime.step1', 'intro.ultime.step2']);
  });

  it('has exactly the 5 expected tracks: none extra, none missing, none twice', () => {
    const ids = ultime.tracks.map((t) => t.id);
    expect(ids).toHaveLength(5);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...TRACK_IDS].sort());
  });

  it('has no caption track: nothing animates the captions', () => {
    expect(ultime.tracks.filter((t) => t.id.startsWith('caption.'))).toEqual([]);
  });

  it.each(TRACK_IDS)('track %s has exactly one key, at time 0', (id) => {
    expect(track(id).keys).toHaveLength(1);
    expect(track(id).keys[0]!.at).toBe(0);
  });
});

describe('ultime script: poses', () => {
  it('shows the stage fully opaque', () => {
    expect(at(track('stage'), 0).opacity).toBe(1);
    expect(propsOf(track('stage'))).toEqual(['opacity']);
  });

  it.each(ROW_Y.map((y, index) => [index + 1, y] as const))('row.%s sits at x 14, y %s', (n, y) => {
    const pose = at(track(`row.${n}`), 0);
    expect(pose.x).toBe(14);
    expect(pose.y).toBe(y);
    expect(pose.opacity).toBe(1);
    expect(pose.scale).toBe(1);
    expect(propsOf(track(`row.${n}`))).toEqual(['x', 'y']);
  });

  it('keeps the four rows one under the other, inside the stage', () => {
    ROW_Y.forEach((y, index) => {
      const pose = at(track(`row.${index + 1}`), ultime.poster);
      expect(pose.x + 338).toBeLessThanOrEqual(ultime.stage.w);
      expect(pose.y + 86).toBeLessThanOrEqual(ultime.stage.h);
      if (index > 0) expect(y).toBeGreaterThan(ROW_Y[index - 1]! + 86);
    });
  });

  it('is the same picture at any time (nothing moves)', () => {
    for (const t of [0, 1, 10]) {
      for (const id of TRACK_IDS) expect(at(track(id), t), `${id} at ${t}`).toEqual(at(track(id), 0));
    }
  });
});

describe('ultime script: strings', () => {
  const dicts = { fr, en, es, it: italian } as Record<string, Record<string, string>>;
  const keys = [ultime.title, ultime.alt, ...ultime.captions];

  it.each(Object.keys(dicts))('every title, alt and caption key exists in %s', (lang) => {
    expect(keys.filter((k) => !(k in dicts[lang]!))).toEqual([]);
  });
});
