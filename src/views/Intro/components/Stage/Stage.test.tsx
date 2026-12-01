import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { fr } from '@/data/strings.fr';
import { modeIconSmall } from '@/shared/Chrome';
import { renderScreen } from '@/test/renderScreen';
import { dilemma } from '../../domain/dilemma';
import { flash } from '../../domain/flash';
import { propsOf, stepStart } from '../../domain/script';
import { ultime } from '../../domain/ultime';
import { Stage } from './index';

type TFrame = { offset?: number; left?: string; top?: string; opacity?: number | string; transform?: string };
type TOptions = { duration?: number; iterations?: number; fill?: string };

const PERCENT = (value: string | undefined) => Number.parseFloat(value ?? 'NaN');
const REDUCE = '(prefers-reduced-motion: reduce)';

function setAnimate(fn: unknown) {
  if (fn === undefined) Reflect.deleteProperty(Element.prototype, 'animate');
  else Object.defineProperty(Element.prototype, 'animate', { value: fn, configurable: true, writable: true });
}

function stubMatchMedia(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === REDUCE, media: query }));
}

/** An `animate` stub that remembers every animation it handed out. */
function stubAnimate() {
  const cancels: ReturnType<typeof vi.fn>[] = [];
  const pauses: ReturnType<typeof vi.fn>[] = [];
  const animations: { cancel: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; currentTime: number }[] = [];
  const animate = vi.fn(function animateStub() {
    const cancel = vi.fn();
    const pause = vi.fn();
    cancels.push(cancel);
    pauses.push(pause);
    const animation = { cancel, pause, currentTime: 0 };
    animations.push(animation);
    return animation;
  });
  setAnimate(animate);
  return { animate, cancels, pauses, animations };
}

const steps = flash.captions.map((key) => fr[key as keyof typeof fr]);

afterEach(() => {
  setAnimate(undefined);
  vi.unstubAllGlobals();
});

describe('Stage: moving', () => {
  beforeEach(() => stubMatchMedia(false));

  it('plays every track on its own element, once, and holds on the last picture', () => {
    const { animate } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');

    expect(animate).toHaveBeenCalledTimes(40);
    const hit = new Set<string>();
    animate.mock.calls.forEach((args, i) => {
      const [frames, options] = args as unknown as [TFrame[], TOptions];
      const el = animate.mock.contexts[i] as Element;
      const id = el.getAttribute('data-track');
      const track = flash.tracks.find((t) => t.id === id);
      expect(track, `animated element ${String(id)}`).toBeDefined();
      hit.add(id!);
      expect(options.duration).toBeCloseTo(28500, 3);
      expect(options.duration).toBeCloseTo(flash.duration * 1000, 3);
      expect(options.iterations).toBe(1);
      expect(options.fill).toBe('forwards');

      const offsets = frames.map((f) => f.offset!);
      expect(offsets[0]).toBe(0);
      expect(offsets[offsets.length - 1]).toBe(1);
      offsets.forEach((o, j) => {
        if (j > 0) expect(o).toBeGreaterThanOrEqual(offsets[j - 1]!);
      });
      for (const key of track!.keys) {
        expect(offsets.some((o) => Math.abs(o - key.at / flash.duration) < 1e-9), `${id} key at ${key.at}`).toBe(true);
      }

      const props = propsOf(track!);
      for (const frame of frames) {
        expect('left' in frame).toBe(props.includes('x'));
        expect('top' in frame).toBe(props.includes('y'));
        expect('opacity' in frame).toBe(props.includes('opacity'));
        expect('transform' in frame).toBe(props.includes('scale'));
      }
      if (props.includes('x')) {
        for (const key of track!.keys) {
          const frame = frames.find((f) => Math.abs(f.offset! - key.at / flash.duration) < 1e-9)!;
          expect(Math.abs(PERCENT(frame.left) - (key.x! / 366) * 100)).toBeLessThan(0.01);
          expect(Math.abs(PERCENT(frame.top) - (key.y! / 420) * 100)).toBeLessThan(0.01);
          expect(frame.left).toMatch(/%$/);
          expect(frame.top).toMatch(/%$/);
        }
      }
    });
    expect(hit.size).toBe(40);
  });

  it('carries each data-track id exactly once, and the five caption layers', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={flash} />, 'fr');
    const ids = [...container.querySelectorAll('[data-track]')].map((el) => el.getAttribute('data-track'));
    expect(ids).toHaveLength(40);
    expect([...ids].sort()).toEqual(flash.tracks.map((t) => t.id).sort());
    expect(container.querySelectorAll('[data-track^="caption."]')).toHaveLength(5);
    flash.captions.forEach((_, i) => {
      expect(container.querySelector(`[data-track="caption.${i + 1}"]`)).toHaveTextContent(steps[i]!);
    });
    expect(screen.getByTestId('intro-captions')).toBeInTheDocument();
    expect(screen.queryByTestId('intro-steps')).not.toBeInTheDocument();
  });

  it('is one picture with the alt text, holding every track but the captions', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={flash} />, 'fr');
    const picture = screen.getByRole('img', { name: fr['intro.flash.alt'] });
    expect(picture).toBe(screen.getByTestId('intro-stage'));
    expect(picture.querySelector('[data-track="stage"]')).not.toBeNull();
    expect(picture.querySelectorAll('[data-track]')).toHaveLength(35);
    expect(container.querySelectorAll('[data-track]')).toHaveLength(40);
  });

  it('cancels every animation on unmount', () => {
    const { cancels } = stubAnimate();
    const view = renderScreen(<Stage script={flash} />, 'fr');
    expect(cancels).toHaveLength(40);
    cancels.forEach((c) => expect(c).not.toHaveBeenCalled());
    view.unmount();
    cancels.forEach((c) => expect(c).toHaveBeenCalled());
  });
});

/** The same time map as the storyboard's, written out here: 30% faster except the four hush windows. */
const FULL_SPEED = [
  [10.6, 12.1],
  [15.6, 17.1],
  [20.1, 21.3],
  [24.4, 25.6],
] as const;
const paced = (t: number) =>
  0.7 * t + 0.3 * FULL_SPEED.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(t, to) - from), 0);

describe('Stage: step arrows (moving)', () => {
  beforeEach(() => stubMatchMedia(false));

  const click = (id: 'intro-step-prev' | 'intro-step-next') => fireEvent.click(screen.getByTestId(id));
  const allAt = (animations: { currentTime: number }[], seconds: number) =>
    animations.forEach((a) => expect(a.currentTime / 1000).toBeCloseTo(seconds, 3));

  it('puts a previous and a next button, with their French labels, inside the captions area and outside any track', () => {
    stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    const area = screen.getByTestId('intro-captions');
    const prev = screen.getByRole('button', { name: fr['intro.step.prev'] });
    const next = screen.getByRole('button', { name: fr['intro.step.next'] });
    expect(prev).toBe(screen.getByTestId('intro-step-prev'));
    expect(next).toBe(screen.getByTestId('intro-step-next'));
    expect(area).toContainElement(prev);
    expect(area).toContainElement(next);
    expect(prev).toHaveAttribute('type', 'button');
    expect(prev.closest('[data-track]')).toBeNull();
    expect(next.closest('[data-track]')).toBeNull();
    expect(document.querySelectorAll('[data-track]')).toHaveLength(flash.tracks.length);
  });

  it('next jumps every animation to the start of the next step', () => {
    const { animations } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    animations.forEach((a) => { a.currentTime = paced(9) * 1000; }); // step 2
    click('intro-step-next');
    allAt(animations, stepStart(flash, 3));
  });

  it('prev jumps to the start of the previous step', () => {
    const { animations } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    animations.forEach((a) => { a.currentTime = paced(9) * 1000; });
    click('intro-step-prev');
    allAt(animations, stepStart(flash, 1));
    expect(stepStart(flash, 1)).toBe(0);
  });

  it('wraps: next from step 5 goes to step 1, prev from step 1 goes to step 5', () => {
    const { animations } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    animations.forEach((a) => { a.currentTime = paced(38) * 1000; }); // step 5
    click('intro-step-next');
    allAt(animations, 0);
    animations.forEach((a) => { a.currentTime = paced(3) * 1000; }); // step 1
    click('intro-step-prev');
    allAt(animations, stepStart(flash, 5));
  });

  it('from the held end: next restarts at step 1, prev goes to the start of step 4', () => {
    const { animations } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    animations.forEach((a) => { a.currentTime = flash.duration * 1000; });
    click('intro-step-next');
    allAt(animations, 0);
    animations.forEach((a) => { a.currentTime = flash.duration * 1000; });
    click('intro-step-prev');
    allAt(animations, stepStart(flash, 4));
    expect(stepStart(flash, 4) * 1000).toBeCloseTo(21220, 3);
  });

  it('keeps playing: a click never cancels, never pauses and never animates again', () => {
    const { animate, cancels, pauses, animations } = stubAnimate();
    renderScreen(<Stage script={flash} />, 'fr');
    const created = animate.mock.calls.length;
    animations.forEach((a) => { a.currentTime = paced(15) * 1000; });
    click('intro-step-next');
    click('intro-step-prev');
    click('intro-step-prev');
    expect(animate).toHaveBeenCalledTimes(created);
    cancels.forEach((c) => expect(c).not.toHaveBeenCalled());
    pauses.forEach((p) => expect(p).not.toHaveBeenCalled());
  });
});

describe.each([
  ['reduced motion', () => { stubMatchMedia(true); return stubAnimate(); }],
  ['no animate support', () => { stubMatchMedia(false); setAnimate(undefined); return null; }],
])('Stage: still (%s)', (_name, arrange) => {
  it('shows the poster and the steps as an ordered list, and animates nothing', () => {
    const stub = arrange();
    const { container } = renderScreen(<Stage script={flash} />, 'fr');
    if (stub) expect(stub.animate).not.toHaveBeenCalled();

    const list = screen.getByTestId('intro-steps');
    expect(list.tagName).toBe('OL');
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(steps);
    expect(container.querySelectorAll('[data-track^="caption."]')).toHaveLength(0);
    expect(screen.queryByTestId('intro-step-prev')).not.toBeInTheDocument();
    expect(screen.queryByTestId('intro-step-next')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: fr['intro.flash.alt'] })).toBeInTheDocument();

    const phone = container.querySelector<HTMLElement>('[data-track="phone"]')!;
    expect(Math.abs(PERCENT(phone.style.left) - (220 / 366) * 100)).toBeLessThan(0.01);
    expect(Math.abs(PERCENT(phone.style.top) - (86 / 420) * 100)).toBeLessThan(0.01);
    expect(phone.style.left).toMatch(/%$/);
    expect(phone.style.opacity).toBe('1');
  });

  it('keeps every other track in the picture, once each', () => {
    arrange();
    const { container } = renderScreen(<Stage script={flash} />, 'fr');
    const ids = [...container.querySelectorAll('[data-track]')].map((el) => el.getAttribute('data-track'));
    expect([...ids].sort()).toEqual(flash.tracks.filter((t) => !t.id.startsWith('caption.')).map((t) => t.id).sort());
  });
});

describe('Stage: the Dilemma scene (moving)', () => {
  beforeEach(() => stubMatchMedia(false));

  const dilemmaSteps = dilemma.captions.map((key) => fr[key as keyof typeof fr]);
  const track = (container: HTMLElement, id: string) => container.querySelector<HTMLElement>(`[data-track="${id}"]`)!;

  it('plays every track on its own element, once, and holds on the last picture', () => {
    const { animate } = stubAnimate();
    renderScreen(<Stage script={dilemma} />, 'fr');

    expect(animate).toHaveBeenCalledTimes(24);
    const hit = new Set<string>();
    animate.mock.calls.forEach((args, i) => {
      const [frames, options] = args as unknown as [TFrame[], TOptions];
      const el = animate.mock.contexts[i] as Element;
      const id = el.getAttribute('data-track')!;
      const found = dilemma.tracks.find((t) => t.id === id);
      expect(found, `animated element ${id}`).toBeDefined();
      hit.add(id);
      expect(options).toEqual({ duration: 20000, iterations: 1, fill: 'forwards' });
      const offsets = frames.map((f) => f.offset!);
      expect(offsets[0]).toBe(0);
      expect(offsets[offsets.length - 1]).toBe(1);
      for (const key of found!.keys) {
        expect(offsets.some((o) => Math.abs(o - key.at / dilemma.duration) < 1e-9), `${id} key at ${key.at}`).toBe(true);
      }
      const props = propsOf(found!);
      for (const frame of frames) {
        expect('left' in frame).toBe(props.includes('x'));
        expect('top' in frame).toBe(props.includes('y'));
        expect('opacity' in frame).toBe(props.includes('opacity'));
        expect('transform' in frame).toBe(props.includes('scale'));
      }
    });
    expect(hit.size).toBe(24);
  });

  it('carries each data-track id exactly once, with the four caption layers, and none of the Flash scene', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={dilemma} />, 'fr');
    const ids = [...container.querySelectorAll('[data-track]')].map((el) => el.getAttribute('data-track'));
    expect(ids).toHaveLength(24);
    expect([...ids].sort()).toEqual(dilemma.tracks.map((t) => t.id).sort());
    expect(container.querySelectorAll('[data-track^="caption."]')).toHaveLength(4);
    dilemma.captions.forEach((_, i) => {
      expect(track(container, `caption.${i + 1}`)).toHaveTextContent(dilemmaSteps[i]!);
    });
    for (const flashOnly of ['side.a', 'heart.otters', 'hush.a', 'guess.1', 'votes.1', 'points.1', 'card.a1']) {
      expect(track(container, flashOnly), flashOnly).toBeNull();
    }
  });

  it('is one picture with the alt text, holding every track but the captions', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={dilemma} />, 'fr');
    const picture = screen.getByRole('img', { name: fr['intro.dilemma.alt'] });
    expect(picture).toBe(screen.getByTestId('intro-stage'));
    expect(picture.querySelector('[data-track="stage"]')).not.toBeNull();
    expect(picture.querySelectorAll('[data-track]')).toHaveLength(20);
    expect(container.querySelectorAll('[data-track]')).toHaveLength(24);
  });

  it('draws the scene: the two couple labels, the question, the four players, the countdown, the bubbles, the verdicts and the crowns', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={dilemma} />, 'fr');
    const stage = track(container, 'stage');

    // the couple labels are always there: in the stage track, in no track of their own
    for (const n of [1, 2]) {
      const label = within(stage).getByText(fr['howto.couple'].replace('{n}', String(n)));
      expect(label.closest('[data-track]')).toBe(stage);
    }
    expect(track(container, 'panel.1')).toBeInTheDocument();
    expect(track(container, 'panel.2')).toBeInTheDocument();

    const card = track(container, 'card');
    expect(card).toHaveTextContent(fr['intro.question'].replace('{n}', '1'));
    expect(card).toHaveTextContent(fr['intro.dilemma.q']);
    expect(track(container, 'phone')).toHaveTextContent('?');

    for (const name of ['Scarlett', 'Dave', 'Hazel', 'Pip']) {
      expect(track(container, name.toLowerCase())).toHaveTextContent(name);
    }

    for (const n of [3, 2, 1]) {
      const count = track(container, `count.${n}`);
      expect(count.textContent).toBe(String(n));
      expect(count).toHaveAttribute('aria-hidden', 'true');
    }

    expect(track(container, 'point.scarlett').textContent).toBe('👉 Dave');
    expect(track(container, 'point.dave').textContent).toBe('👉 Dave');
    expect(track(container, 'point.hazel').textContent).toBe('👉 Pip');
    expect(track(container, 'point.pip').textContent).toBe('👉 Hazel');
    expect(within(stage).getAllByText('👉 Dave')).toHaveLength(2);
    expect(within(stage).getAllByText('👉 Pip')).toHaveLength(1);
    expect(within(stage).getAllByText('👉 Hazel')).toHaveLength(1);

    expect(track(container, 'verdict.1')).toHaveTextContent(fr['resolve.match']);
    expect(track(container, 'verdict.2')).toHaveTextContent(fr['resolve.miss']);

    expect(within(stage).getAllByText('👑')).toHaveLength(2);
    expect(track(container, 'crown.scarlett').textContent).toBe('👑');
    expect(track(container, 'crown.dave').textContent).toBe('👑');
  });

  it('cancels every animation on unmount', () => {
    const { cancels } = stubAnimate();
    const view = renderScreen(<Stage script={dilemma} />, 'fr');
    expect(cancels).toHaveLength(24);
    cancels.forEach((c) => expect(c).not.toHaveBeenCalled());
    view.unmount();
    cancels.forEach((c) => expect(c).toHaveBeenCalled());
  });

  describe('step arrows', () => {
    const click = (id: 'intro-step-prev' | 'intro-step-next') => fireEvent.click(screen.getByTestId(id));
    const allAt = (animations: { currentTime: number }[], seconds: number) =>
      animations.forEach((a) => expect(a.currentTime / 1000).toBeCloseTo(seconds, 3));
    const setAll = (animations: { currentTime: number }[], seconds: number) =>
      animations.forEach((a) => {
        a.currentTime = seconds * 1000;
      });

    it('puts a previous and a next button inside the captions area and outside any track', () => {
      stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      const area = screen.getByTestId('intro-captions');
      const prev = screen.getByRole('button', { name: fr['intro.step.prev'] });
      const next = screen.getByRole('button', { name: fr['intro.step.next'] });
      expect(area).toContainElement(prev);
      expect(area).toContainElement(next);
      expect(prev.closest('[data-track]')).toBeNull();
      expect(next.closest('[data-track]')).toBeNull();
    });

    it('next jumps every animation to the start of the next step: 4.6, 10.2, 17.7', () => {
      const { animations } = stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      setAll(animations, 2); // step 1
      click('intro-step-next');
      allAt(animations, 4.6);
      click('intro-step-next');
      allAt(animations, 10.2);
      setAll(animations, 12); // the clock is the animations' time: put it back in step 3
      click('intro-step-next');
      allAt(animations, 17.7);
    });

    it('prev jumps to the start of the previous step', () => {
      const { animations } = stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      setAll(animations, 12); // step 3
      click('intro-step-prev');
      allAt(animations, 4.6);
      setAll(animations, 7); // step 2
      click('intro-step-prev');
      allAt(animations, 0);
    });

    it('wraps: next from step 4 goes to step 1, prev from step 1 goes to step 4', () => {
      const { animations } = stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      setAll(animations, 19); // step 4
      click('intro-step-next');
      allAt(animations, 0);
      setAll(animations, 2); // step 1
      click('intro-step-prev');
      allAt(animations, 17.7);
    });

    it('from the held end: next restarts at step 1, prev goes to the start of step 3', () => {
      const { animations } = stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      setAll(animations, dilemma.duration);
      click('intro-step-next');
      allAt(animations, 0);
      setAll(animations, dilemma.duration);
      click('intro-step-prev');
      allAt(animations, 10.2);
    });

    it('keeps playing: a click never cancels, never pauses and never animates again', () => {
      const { animate, cancels, pauses, animations } = stubAnimate();
      renderScreen(<Stage script={dilemma} />, 'fr');
      const created = animate.mock.calls.length;
      setAll(animations, 8);
      click('intro-step-next');
      click('intro-step-prev');
      click('intro-step-prev');
      expect(animate).toHaveBeenCalledTimes(created);
      cancels.forEach((c) => expect(c).not.toHaveBeenCalled());
      pauses.forEach((p) => expect(p).not.toHaveBeenCalled());
    });
  });
});

describe.each([
  ['reduced motion', () => { stubMatchMedia(true); return stubAnimate(); }],
  ['no animate support', () => { stubMatchMedia(false); setAnimate(undefined); return null; }],
])('Stage: the Dilemma scene, still (%s)', (_name, arrange) => {
  it('shows the poster and the four steps as an ordered list, and animates nothing', () => {
    const stub = arrange();
    const { container } = renderScreen(<Stage script={dilemma} />, 'fr');
    if (stub) expect(stub.animate).not.toHaveBeenCalled();

    const list = screen.getByTestId('intro-steps');
    expect(list.tagName).toBe('OL');
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(dilemma.captions.map((key) => fr[key as keyof typeof fr]));
    expect(container.querySelectorAll('[data-track^="caption."]')).toHaveLength(0);
    expect(screen.queryByTestId('intro-step-prev')).not.toBeInTheDocument();
    expect(screen.queryByTestId('intro-step-next')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: fr['intro.dilemma.alt'] })).toBeInTheDocument();

    const phone = container.querySelector<HTMLElement>('[data-track="phone"]')!;
    expect(Math.abs(PERCENT(phone.style.left) - (163 / 366) * 100)).toBeLessThan(0.01);
    expect(Math.abs(PERCENT(phone.style.top) - (122 / 420) * 100)).toBeLessThan(0.01);
    expect(phone.style.left).toMatch(/%$/);
    expect(phone.style.opacity).toBe('1');

    // poster state: couple 1 highlighted with its verdict, couple 2 not, the four bubbles up, no crowns
    expect(container.querySelector<HTMLElement>('[data-track="panel.1"]')!.style.opacity).toBe('1');
    expect(container.querySelector<HTMLElement>('[data-track="panel.2"]')!.style.opacity).toBe('0');
    expect(container.querySelector<HTMLElement>('[data-track="verdict.1"]')!.style.opacity).toBe('1');
    expect(container.querySelector<HTMLElement>('[data-track="verdict.2"]')!.style.opacity).toBe('0');
    expect(container.querySelector<HTMLElement>('[data-track="point.dave"]')!.style.opacity).toBe('1');
    expect(container.querySelector<HTMLElement>('[data-track="crown.dave"]')!.style.opacity).toBe('0');
  });

  it('keeps every other track in the picture, once each', () => {
    arrange();
    const { container } = renderScreen(<Stage script={dilemma} />, 'fr');
    const ids = [...container.querySelectorAll('[data-track]')].map((el) => el.getAttribute('data-track'));
    expect([...ids].sort()).toEqual(dilemma.tracks.filter((t) => !t.id.startsWith('caption.')).map((t) => t.id).sort());
  });
});

describe('Stage: the Ultime scene (a still picture, even when motion is allowed)', () => {
  beforeEach(() => stubMatchMedia(false));

  const ultimeSteps = ultime.captions.map((key) => fr[key as keyof typeof fr]);
  const track = (container: HTMLElement, id: string) => container.querySelector<HTMLElement>(`[data-track="${id}"]`)!;

  it('animates nothing and shows the steps as an ordered list, with no arrows', () => {
    const { animate } = stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    expect(animate).not.toHaveBeenCalled();

    const list = screen.getByTestId('intro-steps');
    expect(list.tagName).toBe('OL');
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(ultimeSteps);
    expect(ultimeSteps).toHaveLength(2);
    expect(container.querySelectorAll('[data-track^="caption."]')).toHaveLength(0);
    expect(screen.queryByTestId('intro-step-prev')).not.toBeInTheDocument();
    expect(screen.queryByTestId('intro-step-next')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: fr['intro.ultime.alt'] })).toBeInTheDocument();
  });

  it('keeps the 5 tracks in the picture, once each', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    const ids = [...container.querySelectorAll('[data-track]')].map((el) => el.getAttribute('data-track'));
    expect([...ids].sort()).toEqual(['row.1', 'row.2', 'row.3', 'row.4', 'stage']);
    expect(ids).toHaveLength(5);
  });

  it('puts each row at its poster pose, in percent of the stage', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    expect(track(container, 'stage').style.opacity).toBe('1');
    [20, 118, 216, 314].forEach((y, index) => {
      const row = track(container, `row.${index + 1}`);
      expect(Math.abs(PERCENT(row.style.left) - (14 / 366) * 100)).toBeLessThan(0.01);
      expect(Math.abs(PERCENT(row.style.top) - (y / 420) * 100)).toBeLessThan(0.01);
      expect(row.style.left).toMatch(/%$/);
      expect(row.style.top).toMatch(/%$/);
    });
  });

  it('draws the four rows: round labels, mode names, sub lines, hidden number badges, the final in rapid-fire', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    const rows: [string, string, string, string][] = [
      ['row.1', 'Manche 1', fr['howto.flash.name'], fr['intro.ultime.r1']],
      ['row.2', 'Manche 2', fr['howto.flash.name'], fr['intro.ultime.r2']],
      ['row.3', 'Manche 3', fr['howto.dilemma.name'], fr['intro.ultime.r3']],
      ['row.4', fr['intro.ultime.final'], fr['intro.ultime.rapid'], fr['intro.ultime.r4']],
    ];
    rows.forEach(([id, label, name, sub], index) => {
      const row = track(container, id);
      expect(within(row).getByText(label)).toBeInTheDocument();
      expect(within(row).getByText(name)).toBeInTheDocument();
      expect(within(row).getByText(sub)).toBeInTheDocument();
      expect(within(row).getByText(String(index + 1))).toHaveAttribute('aria-hidden', 'true');
    });
    expect(within(track(container, 'stage')).getAllByText(fr['howto.flash.name'])).toHaveLength(2);
    expect(within(track(container, 'stage')).getAllByText(fr['howto.dilemma.name'])).toHaveLength(1);
    // What the player reads: the two secret-answer rounds are called Dilemme, the pointing round Flash.
    expect(within(track(container, 'stage')).getAllByText('Dilemme')).toHaveLength(2);
    expect(within(track(container, 'stage')).getAllByText('Flash')).toHaveLength(1);
  });

  it('draws the Flash icon on rows 1 and 2, the Dilemma icon on row 3 and a crown on row 4', () => {
    stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    const icon = (id: string) => track(container, id).querySelector('img');
    expect(modeIconSmall('flash')).not.toBe('');
    expect(modeIconSmall('flash')).not.toBe(modeIconSmall('dilemma'));
    expect(icon('row.1')!.getAttribute('src')).toBe(modeIconSmall('flash'));
    expect(icon('row.2')!.getAttribute('src')).toBe(modeIconSmall('flash'));
    expect(icon('row.3')!.getAttribute('src')).toBe(modeIconSmall('dilemma'));
    expect(icon('row.4')).toBeNull();
    expect(within(track(container, 'row.4')).getByText('👑')).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(3);
  });

  it('is the same still picture with reduced motion', () => {
    stubMatchMedia(true);
    const { animate } = stubAnimate();
    const { container } = renderScreen(<Stage script={ultime} />, 'fr');
    expect(animate).not.toHaveBeenCalled();
    expect([...screen.getByTestId('intro-steps').querySelectorAll('li')].map((li) => li.textContent)).toEqual(ultimeSteps);
    expect(track(container, 'row.3')).toBeInTheDocument();
  });
});
