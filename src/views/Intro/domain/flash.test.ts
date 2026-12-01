import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from '@/data/strings.en';
import { es } from '@/data/strings.es';
import { fr } from '@/data/strings.fr';
import { it as italian } from '@/data/strings.it';
import { flash } from './flash';
import { at, propsOf, type TTrack } from './script';

const TRACK_IDS = [
  'stage',
  'scarlett',
  'dave',
  'hazel',
  'pip',
  'heart.otters',
  'heart.squirrels',
  'side.a',
  'side.b',
  'split',
  'phone',
  'phone.q1',
  'phone.q2',
  'card.a1',
  'card.b1',
  'card.a2',
  'card.b2',
  'hush.a',
  'hush.b',
  'guess.1',
  'guess.2',
  'answer.1',
  'answer.2',
  'votes.1',
  'votes.2',
  'vote.1.exact',
  'vote.1.close',
  'vote.1.miss',
  'vote.2.exact',
  'vote.2.close',
  'vote.2.miss',
  'points.1',
  'points.2',
  'crown.scarlett',
  'crown.dave',
  'caption.1',
  'caption.2',
  'caption.3',
  'caption.4',
  'caption.5',
];
const WITH_XY = ['scarlett', 'dave', 'hazel', 'pip', 'phone'];

/** The authoring timeline (0 to 40 s) is played through this time map: 30% faster, except while a hush bubble shows. */
const PACE = 0.7;
const FULL_SPEED = [
  [10.6, 12.1],
  [15.6, 17.1],
  [20.1, 21.3],
  [24.4, 25.6],
] as const;
const paced = (t: number) =>
  PACE * t + (1 - PACE) * FULL_SPEED.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(t, to) - from), 0);

const track = (id: string): TTrack => {
  const found = flash.tracks.find((t) => t.id === id);
  if (!found) throw new Error(`no track ${id}`);
  return found;
};
/** Pose at an AUTHORING second (the story below is told in the authoring timeline). */
const pose = (id: string, t: number) => at(track(id), paced(t));
const op = (id: string, t: number) => pose(id, t).opacity;
const near = (actual: number, expected: number, tol: number) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);
const xy = (id: string, t: number, x: number, y: number) => {
  near(pose(id, t).x, x, 1);
  near(pose(id, t).y, y, 1);
};
/** Position at a REAL time of the run. */
const xyAt = (id: string, t: number, x: number, y: number) => {
  near(at(track(id), t).x, x, 1);
  near(at(track(id), t).y, y, 1);
};
const opacity = (id: string, t: number, value: number) => near(op(id, t), value, 0.01);

describe('flash script: shape', () => {
  it('has the expected header', () => {
    expect(flash.mode).toBe('flash');
    expect(flash.duration).toBeCloseTo(28.5, 6);
    expect(flash.duration).toBeCloseTo(paced(38.4), 6);
    expect(flash.stage).toEqual({ w: 366, h: 420 });
    expect(flash.poster).toBeCloseTo(22.62, 6);
    expect(flash.poster).toBeCloseTo(paced(30), 6);
    expect(flash.poster).toBeGreaterThanOrEqual(0);
    expect(flash.poster).toBeLessThanOrEqual(flash.duration);
    expect(flash.title).toBe('intro.flash.title');
    expect(flash.alt).toBe('intro.flash.alt');
    expect(flash.captions).toEqual([1, 2, 3, 4, 5].map((n) => `intro.flash.step${n}`));
  });

  it('has exactly the 40 expected tracks: none extra, none missing, none twice', () => {
    const ids = flash.tracks.map((t) => t.id);
    expect(ids).toHaveLength(40);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...TRACK_IDS].sort());
  });
});

describe.each(TRACK_IDS)('flash track %s', (id) => {
  const t = () => track(id);

  it('has keys strictly increasing in time, inside [0, duration]', () => {
    const keys = t().keys;
    expect(keys.length).toBeGreaterThanOrEqual(1);
    keys.forEach((k, i) => {
      expect(k.at).toBeGreaterThanOrEqual(0);
      expect(k.at).toBeLessThanOrEqual(flash.duration);
      if (i > 0) expect(k.at).toBeGreaterThan(keys[i - 1]!.at);
    });
  });

  it('has each property in every key or in none; x and y together', () => {
    const keys = t().keys;
    for (const prop of ['x', 'y', 'opacity', 'scale'] as const) {
      const count = keys.filter((k) => k[prop] !== undefined).length;
      expect([0, keys.length], `${id}.${prop}`).toContain(count);
    }
    const props = propsOf(t());
    expect(props.includes('x')).toBe(props.includes('y'));
  });

  it('has x,y exactly where the storyboard should have them', () => {
    expect(propsOf(t()).includes('x')).toBe(WITH_XY.includes(id));
  });

  it('keeps positions in the stage, opacity in [0,1], scale above 0', () => {
    for (const k of t().keys) {
      if (k.x !== undefined) {
        expect(k.x).toBeGreaterThanOrEqual(0);
        expect(k.x).toBeLessThanOrEqual(366);
      }
      if (k.y !== undefined) {
        expect(k.y).toBeGreaterThanOrEqual(0);
        expect(k.y).toBeLessThanOrEqual(420);
      }
      if (k.opacity !== undefined) {
        expect(k.opacity).toBeGreaterThanOrEqual(0);
        expect(k.opacity).toBeLessThanOrEqual(1);
      }
      if (k.scale !== undefined) expect(k.scale).toBeGreaterThan(0);
    }
  });
});

describe('flash script: strings', () => {
  const dicts = { fr, en, es, it: italian } as Record<string, Record<string, string>>;
  const keys = [flash.title, flash.alt, ...flash.captions];

  it.each(Object.keys(dicts))('every title, alt and caption key exists in %s', (lang) => {
    expect(keys.filter((k) => !(k in dicts[lang]!))).toEqual([]);
  });
});

describe('flash script: captions', () => {
  const caps = [1, 2, 3, 4, 5].map((n) => `caption.${n}`);

  it('shows at least one caption at every 0.1 s sample of the run', () => {
    for (let i = 0; i * 0.1 <= flash.duration; i += 1) {
      const t = i * 0.1;
      expect(Math.max(...caps.map((c) => at(track(c), t).opacity)), `t=${t}`).toBeGreaterThan(0);
    }
  });

  it.each([
    [3, 1],
    [15, 2],
    [26.6, 3],
    [32, 4],
    [38, 5],
  ])('at t=%s exactly caption %s is at 1 and the others at 0', (t, n) => {
    caps.forEach((c, i) => opacity(c, t, i + 1 === n ? 1 : 0));
  });

  it('plays once: the stage fades in and stays, caption 1 does not come back, caption 5 stays', () => {
    expect(at(track('stage'), 0).opacity).toBe(0);
    expect(at(track('stage'), 1).opacity).toBe(1);
    expect(at(track('stage'), flash.duration).opacity).toBe(1);
    expect(track('stage').keys.every((k) => k.at <= 1.0001)).toBe(true);
    expect(at(track('caption.1'), flash.duration).opacity).toBe(0);
    for (const k of track('caption.1').keys) if (k.at > paced(6.6)) expect(k.opacity).toBe(0);
    expect(at(track('caption.5'), flash.duration).opacity).toBe(1);
  });
});

describe('flash script: the held last picture', () => {
  const end = () => flash.duration;

  it('has no key later than the duration', () => {
    for (const t of flash.tracks) for (const k of t.keys) expect(k.at, t.id).toBeLessThanOrEqual(end() + 1e-9);
  });

  it('shows step 5, both crowns and no phone at the very end', () => {
    expect(at(track('stage'), end()).opacity).toBe(1);
    expect(at(track('caption.5'), end()).opacity).toBe(1);
    for (const n of [1, 2, 3, 4]) expect(at(track(`caption.${n}`), end()).opacity, `caption.${n}`).toBe(0);
    for (const id of ['crown.scarlett', 'crown.dave']) {
      expect(at(track(id), end()).opacity, id).toBe(1);
      expect(at(track(id), end()).scale, id).toBe(1);
    }
    expect(at(track('phone'), end()).opacity).toBe(0);
  });

  it('keeps the avatars where they ended', () => {
    xyAt('scarlett', end(), 34, 84);
    xyAt('dave', end(), 268, 84);
    xyAt('hazel', end(), 34, 236);
    xyAt('pip', end(), 268, 236);
  });
});

describe('flash script: the story', () => {
  it('0 to 3.5: the four stand together, hearts shown', () => {
    xy('scarlett', 1.5, 56, 150);
    xy('dave', 1.5, 118, 150);
    xy('hazel', 1.5, 184, 150);
    xy('pip', 1.5, 246, 150);
    opacity('heart.otters', 1.5, 1);
    opacity('heart.squirrels', 1.5, 1);
    opacity('side.a', 1.5, 0);
    opacity('phone', 1.5, 0);
  });

  it('after the split: four corners, hearts gone, sides and divider shown', () => {
    xy('scarlett', 7, 34, 84);
    xy('dave', 7, 268, 84);
    xy('hazel', 7, 34, 236);
    xy('pip', 7, 268, 236);
    opacity('heart.otters', 7, 0);
    opacity('heart.squirrels', 7, 0);
    for (const id of ['side.a', 'side.b', 'split']) opacity(id, 7, 1);
    xy('phone', 7, 163, 176);
    opacity('phone', 7, 1);
  });

  it('Scarlett: question 1 on the card, then she hushes', () => {
    xy('phone', 9, 108, 86);
    opacity('phone', 9, 1);
    opacity('phone.q1', 9, 1);
    opacity('phone.q2', 9, 0);
    opacity('card.a1', 9, 1);
    opacity('hush.a', 9, 0);
    opacity('card.a1', 11.4, 0);
    opacity('hush.a', 11.4, 1);
  });

  it('Hazel: question 1', () => {
    xy('phone', 14.3, 108, 238);
    opacity('card.b1', 14.3, 1);
    opacity('hush.b', 14.3, 0);
    opacity('hush.b', 16.4, 1);
    opacity('card.b1', 16.4, 0);
  });

  it('round 2: Scarlett receives the phone already on Q2, then Hazel', () => {
    xy('phone', 18.2, 108, 86);
    opacity('phone.q2', 18.2, 1);
    opacity('phone.q1', 18.2, 0);
    opacity('card.a2', 19, 1);
    opacity('hush.a', 20.7, 1);
    opacity('card.a2', 20.7, 0);
    xy('phone', 23.2, 108, 238);
    opacity('card.b2', 23.2, 1);
    opacity('hush.b', 25, 1);
  });

  it('the phone crosses to Dave: first guess, vote and points', () => {
    xy('phone', 28, 220, 86);
    opacity('phone.q1', 28, 1);
    opacity('guess.1', 30, 1);
    opacity('answer.1', 30, 1);
    opacity('votes.1', 30, 1);
    expect(pose('vote.1.exact', 30).scale).toBeGreaterThan(1);
    expect(op('vote.1.close', 30)).toBeLessThan(1);
    expect(op('vote.1.miss', 30)).toBeLessThan(1);
    opacity('points.1', 30, 0);
    opacity('points.1', 31.5, 1);
    opacity('votes.1', 31.5, 0);
    opacity('guess.1', 31.5, 0);
  });

  it('Pip: second guess, vote and points; the first points stay', () => {
    xy('phone', 33, 220, 238);
    opacity('guess.2', 35, 1);
    opacity('answer.2', 35, 1);
    opacity('votes.2', 35, 1);
    expect(pose('vote.2.close', 35).scale).toBeGreaterThan(1);
    expect(op('vote.2.exact', 35)).toBeLessThan(1);
    expect(op('vote.2.miss', 35)).toBeLessThan(1);
    opacity('points.2', 35.8, 1);
    opacity('points.1', 35.8, 1);
  });

  it('ends with the crowns and the phone gone', () => {
    opacity('crown.scarlett', 38, 1);
    opacity('crown.dave', 38, 1);
    opacity('phone', 38, 0);
  });

  it('keeps each hush fully visible for its authored length (not sped up)', () => {
    for (const [id, from, to, length] of [
      ['hush.a', 10.9, 11.8, 0.9],
      ['hush.b', 15.9, 16.8, 0.9],
      ['hush.a', 20.4, 21, 0.6],
      ['hush.b', 24.7, 25.3, 0.6],
    ] as const) {
      opacity(id, from, 1);
      opacity(id, to, 1);
      expect(paced(to) - paced(from)).toBeCloseTo(length, 6);
      opacity(id, (from + to) / 2, 1);
    }
  });

  it('is 30% faster outside the hush windows', () => {
    expect(paced(9)).toBeCloseTo(6.3, 6);
    expect(paced(18.2)).toBeCloseTo(13.64, 6);
    expect(paced(12) - paced(8)).toBeCloseTo(3.22, 6); // 4 s authored: 2.6 at 0.7 plus 1.4 at full speed (hush)
    xy('phone', 9, 108, 86);
  });

  it('moves the phone gently: a quarter of the way in, it has covered less than a quarter of the distance', () => {
    const y = pose('phone', 12.25).y;
    expect(y).toBeGreaterThanOrEqual(86);
    expect(y).toBeLessThan(86 + (238 - 86) / 4);
  });
});

/**
 * `script.ts`, `keys.ts`, `flash.ts`, `dilemma.ts` and `ultime.ts` are shared byte for byte with the native app, which plays the same storyboards.
 * A change to any of them must be made in both repositories, and the pins below updated together.
 */
const SCRIPT_SHA256 = 'fac652254103f225afe93123e067d237871f51676216935b0a0bf78f427dea15';
const KEYS_SHA256 = '3bc019d5795fc047f9d7e3a3c6b0cc7deae8dd3c561009918b8f40c933aafb37';
const FLASH_SHA256 = 'fbc8f496393bda15f2e7ff58ecb06d5d355b99161220fa825a961dab9b16c3d3';
const DILEMMA_SHA256 = 'd5d5ca24de6c2e763d7767f055f8981616b25617bea6d3d7a27967ff35a3ff5f';
const ULTIME_SHA256 = 'e4c0b4d341af890024024a2678efdcf1221abf8968a058799ee47cdcad1578c7';
const sha256 = (file: string) => createHash('sha256').update(readFileSync(path.join(__dirname, file))).digest('hex');

describe('storyboard files shared with the native app', () => {
  it('script.ts is unchanged', () => {
    expect(sha256('script.ts')).toBe(SCRIPT_SHA256);
  });

  it('keys.ts is unchanged', () => {
    expect(sha256('keys.ts')).toBe(KEYS_SHA256);
  });

  it('flash.ts is unchanged', () => {
    expect(sha256('flash.ts')).toBe(FLASH_SHA256);
  });

  it('dilemma.ts is unchanged', () => {
    expect(sha256('dilemma.ts')).toBe(DILEMMA_SHA256);
  });

  it('ultime.ts is unchanged', () => {
    expect(sha256('ultime.ts')).toBe(ULTIME_SHA256);
  });
});
