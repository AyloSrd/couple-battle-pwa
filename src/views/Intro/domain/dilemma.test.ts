import { describe, expect, it } from 'vitest';
import { en } from '@/data/strings.en';
import { es } from '@/data/strings.es';
import { fr } from '@/data/strings.fr';
import { it as italian } from '@/data/strings.it';
import { dilemma } from './dilemma';
import { at, propsOf, stepAt, stepStart, type TTrack } from './script';

/** The 24 tracks, in the order the storyboard lists them. */
const TRACK_IDS = [
  'stage',
  'scarlett',
  'dave',
  'hazel',
  'pip',
  'phone',
  'card',
  'count.3',
  'count.2',
  'count.1',
  'point.scarlett',
  'point.dave',
  'point.hazel',
  'point.pip',
  'panel.1',
  'panel.2',
  'verdict.1',
  'verdict.2',
  'crown.scarlett',
  'crown.dave',
  'caption.1',
  'caption.2',
  'caption.3',
  'caption.4',
];
const WITH_XY = ['scarlett', 'dave', 'hazel', 'pip', 'phone'];
const POINTS = ['point.scarlett', 'point.dave', 'point.hazel', 'point.pip'];
const COUNTS = ['count.3', 'count.2', 'count.1'];
const CAPTIONS = [1, 2, 3, 4].map((n) => `caption.${n}`);

const TOP = { x: 40, y: 14 };
const DUO1 = { x: 163, y: 122 };
const DUO2 = { x: 163, y: 278 };

const track = (id: string): TTrack => {
  const found = dilemma.tracks.find((t) => t.id === id);
  if (!found) throw new Error(`no track ${id}`);
  return found;
};
const op = (id: string, t: number) => at(track(id), t).opacity;
const near = (actual: number, expected: number, tol = 0.01) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);
const opacity = (id: string, t: number, value: number) => near(op(id, t), value);
const xy = (id: string, t: number, p: { x: number; y: number }) => {
  near(at(track(id), t).x, p.x, 0.01);
  near(at(track(id), t).y, p.y, 0.01);
};
/** Sample times every 0.05 s over the run, rounded so the arithmetic stays exact enough. */
const samples = (from = 0, to = dilemma.duration) => {
  const out: number[] = [];
  for (let i = Math.round(from * 20); i <= Math.round(to * 20); i += 1) out.push(i / 20);
  return out;
};

describe('dilemma script: shape', () => {
  it('has the expected header', () => {
    expect(dilemma.mode).toBe('dilemma');
    expect(dilemma.duration).toBe(20);
    expect(dilemma.stage).toEqual({ w: 366, h: 420 });
    expect(dilemma.poster).toBe(12.6);
    expect(dilemma.title).toBe('intro.dilemma.title');
    expect(dilemma.alt).toBe('intro.dilemma.alt');
    expect(dilemma.captions).toEqual([1, 2, 3, 4].map((n) => `intro.dilemma.step${n}`));
  });

  it('has exactly the 24 expected tracks, in order, none twice', () => {
    const ids = dilemma.tracks.map((t) => t.id);
    expect(ids).toHaveLength(24);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(TRACK_IDS);
  });
});

describe.each(TRACK_IDS)('dilemma track %s', (id) => {
  const t = () => track(id);

  it('has keys strictly increasing in time, inside [0, duration]', () => {
    const keys = t().keys;
    expect(keys.length).toBeGreaterThanOrEqual(1);
    keys.forEach((k, i) => {
      expect(k.at).toBeGreaterThanOrEqual(0);
      expect(k.at).toBeLessThanOrEqual(dilemma.duration);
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

describe('dilemma script: strings', () => {
  const dicts = { fr, en, es, it: italian } as Record<string, Record<string, string>>;
  const keys = [dilemma.title, dilemma.alt, ...dilemma.captions, 'intro.dilemma.q'];

  it.each(Object.keys(dicts))('every title, alt, caption and question key exists in %s', (lang) => {
    expect(keys.filter((k) => !(k in dicts[lang]!))).toEqual([]);
  });
});

describe('dilemma script: captions and steps', () => {
  it('shows exactly one caption, fully, and the others not at all, outside the three cross-fades', () => {
    const crossFades = [
      [4, 4.6],
      [9.6, 10.2],
      [17.1, 17.7],
    ] as const;
    for (const t of samples()) {
      if (crossFades.some(([from, to]) => t >= from - 1e-9 && t <= to + 1e-9)) continue;
      const values = CAPTIONS.map((c) => op(c, t));
      expect(values.filter((v) => Math.abs(v - 1) < 1e-9), `t=${t}`).toHaveLength(1);
      expect(values.filter((v) => v > 1e-9 && v < 1 - 1e-9), `t=${t}`).toHaveLength(0);
    }
  });

  it('shows at least one caption at every sample of the run', () => {
    for (const t of samples()) expect(Math.max(...CAPTIONS.map((c) => op(c, t))), `t=${t}`).toBeGreaterThan(0);
  });

  it('starts its four steps at 0, 4.6, 10.2 and 17.7 seconds', () => {
    expect([1, 2, 3, 4].map((n) => stepStart(dilemma, n))).toEqual([0, 4.6, 10.2, 17.7]);
  });

  it.each([
    [0, 1],
    [2, 1],
    [4.6, 2],
    [7, 2],
    [10.2, 3],
    [12.6, 3],
    [17.7, 4],
    [19, 4],
    [20, 4],
  ])('at t=%s the current step is %s', (t, step) => {
    expect(stepAt(dilemma, t)).toBe(step);
  });

  it('plays once: the stage fades in and stays, caption 1 does not come back, caption 4 stays', () => {
    expect(op('stage', 0)).toBe(0);
    expect(op('stage', 0.6)).toBe(1);
    expect(op('stage', dilemma.duration)).toBe(1);
    expect(op('caption.1', dilemma.duration)).toBe(0);
    for (const k of track('caption.1').keys) if (k.at > 4.6) expect(k.opacity).toBe(0);
    expect(op('caption.4', dilemma.duration)).toBe(1);
  });
});

describe('dilemma script: the held last picture', () => {
  const end = dilemma.duration;

  it('shows the stage, step 4, both verdicts and both crowns at the very end', () => {
    opacity('stage', end, 1);
    opacity('caption.4', end, 1);
    for (const id of ['caption.1', 'caption.2', 'caption.3']) opacity(id, end, 0);
    for (const id of ['verdict.1', 'verdict.2']) {
      opacity(id, end, 1);
      expect(at(track(id), end).scale, id).toBe(1);
    }
    for (const id of ['crown.scarlett', 'crown.dave']) {
      expect(at(track(id), end).opacity, id).toBe(1);
      expect(at(track(id), end).scale, id).toBe(1);
    }
  });

  it('has the phone, the card, the four pointing bubbles and both panels gone at the very end', () => {
    for (const id of ['phone', 'card', ...POINTS, 'panel.1', 'panel.2']) opacity(id, end, 0);
  });

  it('has no key later than the duration and keeps the four players where they are', () => {
    for (const t of dilemma.tracks) for (const k of t.keys) expect(k.at, t.id).toBeLessThanOrEqual(end);
    xy('scarlett', end, { x: 44, y: 130 });
    xy('dave', end, { x: 252, y: 130 });
    xy('hazel', end, { x: 44, y: 286 });
    xy('pip', end, { x: 252, y: 286 });
  });
});

describe('dilemma script: the poster picture (12.6 s)', () => {
  const t = dilemma.poster;

  it('shows step 3 with the first couple highlighted, its verdict, the question, the four pointing bubbles and the phone on couple 1', () => {
    opacity('caption.3', t, 1);
    for (const id of ['caption.1', 'caption.2', 'caption.4']) opacity(id, t, 0);
    opacity('panel.1', t, 1);
    opacity('panel.2', t, 0);
    opacity('verdict.1', t, 1);
    opacity('verdict.2', t, 0);
    for (const id of POINTS) opacity(id, t, 1);
    opacity('card', t, 1);
    for (const id of COUNTS) opacity(id, t, 0);
    for (const id of ['crown.scarlett', 'crown.dave']) opacity(id, t, 0);
    opacity('phone', t, 1);
    xy('phone', t, DUO1);
  });
});

describe('dilemma script: the story', () => {
  it('0 to 1: the four stand in their corners and the stage fades in; the phone and the card are not there yet', () => {
    xy('scarlett', 0.5, { x: 44, y: 130 });
    xy('dave', 0.5, { x: 252, y: 130 });
    xy('hazel', 0.5, { x: 44, y: 286 });
    xy('pip', 0.5, { x: 252, y: 286 });
    opacity('phone', 0.5, 0);
    opacity('card', 0.5, 0);
  });

  it('the phone comes in at the top, with the question card, then waits there', () => {
    opacity('phone', 0.8, 0);
    opacity('phone', 1.2, 1);
    xy('phone', 0.8, TOP);
    xy('phone', 5, TOP);
    xy('phone', 10.2, TOP);
    opacity('card', 1.4, 0);
    opacity('card', 1.8, 1);
    expect(at(track('card'), 1.4).scale).toBe(0.5);
    expect(at(track('card'), 1.8).scale).toBe(1);
    opacity('card', 5, 1);
  });

  it('the three countdown numbers follow each other, one at a time, and end before anybody points', () => {
    for (const t of samples(0, 8)) {
      const on = COUNTS.filter((id) => op(id, t) > 1e-9);
      expect(on.length, `t=${t}: ${on.join(',')}`).toBeLessThanOrEqual(1);
    }
    opacity('count.3', 5.4, 1);
    opacity('count.2', 6.2, 1);
    opacity('count.1', 7, 1);
    const lastKeyAt = (id: string) => track(id).keys[track(id).keys.length - 1]!.at;
    const firstKeyAt = (id: string) => track(id).keys[0]!.at;
    expect(lastKeyAt('count.3')).toBeLessThanOrEqual(firstKeyAt('count.2'));
    expect(lastKeyAt('count.2')).toBeLessThanOrEqual(firstKeyAt('count.1'));
    for (const id of POINTS) expect(lastKeyAt('count.1')).toBeLessThanOrEqual(firstKeyAt(id));
    for (const id of COUNTS) {
      opacity(id, 0, 0);
      opacity(id, 8, 0);
      opacity(id, dilemma.duration, 0);
    }
  });

  it('each countdown number comes in small and leaves big', () => {
    for (const id of COUNTS) {
      const keys = track(id).keys;
      expect(keys[0]!.scale).toBeLessThan(1);
      expect(keys[keys.length - 1]!.scale).toBeGreaterThan(1);
    }
  });

  it('everyone points at the same instant: the four bubbles have identical keys', () => {
    const [first, ...others] = POINTS.map((id) => track(id).keys);
    for (const keys of others) expect(keys).toEqual(first);
    for (const id of POINTS) {
      opacity(id, 7.4, 0);
      opacity(id, 7.9, 1);
      opacity(id, 12.6, 1);
      opacity(id, 17.5, 1);
      opacity(id, 18, 0);
    }
  });

  it('the panels take turns: couple 1, then couple 2, and never both above one half', () => {
    for (const t of samples()) {
      expect(Math.min(op('panel.1', t), op('panel.2', t)), `t=${t}`).toBeLessThanOrEqual(0.5);
    }
    const firstAbove = (id: string) => samples().find((t) => op(id, t) > 0.5)!;
    expect(firstAbove('panel.1')).toBeLessThan(firstAbove('panel.2'));
    for (const t of samples(10.6, 13.6)) opacity('panel.1', t, 1);
    for (const t of samples(14.2, 17.3)) opacity('panel.2', t, 1);
    opacity('panel.1', 10.2, 0);
    opacity('panel.1', 14, 0);
    opacity('panel.2', 13.8, 0);
    opacity('panel.2', 17.7, 0);
  });

  it('each verdict pops in while its own couple is highlighted, and stays', () => {
    opacity('verdict.1', 11.9, 0);
    expect(at(track('verdict.1'), 12).scale).toBe(0.6);
    opacity('panel.1', 12, 1);
    opacity('panel.1', 12.4, 1);
    opacity('verdict.1', 12.4, 1);
    opacity('verdict.1', 15, 1);
    opacity('verdict.2', 15.3, 0);
    expect(at(track('verdict.2'), 15.4).scale).toBe(0.6);
    opacity('panel.2', 15.4, 1);
    opacity('panel.2', 15.8, 1);
    opacity('verdict.2', 15.8, 1);
    opacity('verdict.2', dilemma.duration, 1);
    // the first verdict is on before the phone leaves its couple, the second after it arrives at the next one
    expect(at(track('phone'), 13.6).y).toBeCloseTo(DUO1.y, 6);
    expect(at(track('phone'), 14.4).y).toBeCloseTo(DUO2.y, 6);
  });

  it('the phone goes to couple 1, then couple 2, and is at their position while their panel is fully on', () => {
    for (const t of samples(11, 13.6)) {
      xy('phone', t, DUO1);
      opacity('phone', t, 1);
      opacity('panel.1', t, 1);
    }
    for (const t of samples(14.4, 17.3)) {
      xy('phone', t, DUO2);
      opacity('phone', t, 1);
      opacity('panel.2', t, 1);
    }
  });

  it('the phone travels smoothly: between the stops it is strictly between them, never past', () => {
    for (const t of [10.4, 10.6, 10.8]) {
      expect(at(track('phone'), t).y).toBeGreaterThan(TOP.y);
      expect(at(track('phone'), t).y).toBeLessThan(DUO1.y);
    }
    for (const t of [13.8, 14, 14.2]) {
      expect(at(track('phone'), t).y).toBeGreaterThan(DUO1.y);
      expect(at(track('phone'), t).y).toBeLessThan(DUO2.y);
    }
    // eased: a quarter of the way in it has covered less than a quarter of the distance
    expect(at(track('phone'), 10.4).y - TOP.y).toBeLessThan((DUO1.y - TOP.y) / 4);
    // and it fades out in place after the last stop, never moving
    xy('phone', 18, DUO2);
    opacity('phone', 17.5, 1);
    opacity('phone', 18, 0);
  });

  it('keeps the card until the next question, then the crowns appear', () => {
    opacity('card', 17.5, 1);
    opacity('card', 18, 0);
    expect(at(track('card'), 18).scale).toBe(0.5);
    for (const id of ['crown.scarlett', 'crown.dave']) {
      opacity(id, 18.5, 0);
      opacity(id, 19, 1);
      expect(at(track(id), 18.6).scale).toBe(0.5);
      expect(at(track(id), 19).scale).toBe(1);
    }
  });
});
