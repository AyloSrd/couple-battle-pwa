import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { fr } from '@/data/strings.fr';
import { renderScreen } from '@/test/renderScreen';
import { flash } from '../../domain/flash';
import { propsOf, stepStart } from '../../domain/script';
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
