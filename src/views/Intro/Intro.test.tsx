import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { en } from '@/data/strings.en';
import { deckSizeFor, type TQuestion } from '@/shared/questions';
import { soundEngine } from '@/shared/sound';
import { renderWithApp, type TTestAppOptions } from '@/test/renderApp';
import { expectSynced } from '@/test/expectSynced';
import { dilemma } from './domain/dilemma';
import { flash } from './domain/flash';
import { ultime } from './domain/ultime';
import { IntroView, scriptFor } from './index';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}));

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];

/** A bank that fills every mode for one couple: open 1..30, yes_no 31..38, who_of_two 41..52, choice 61..63. */
const BANK: TQuestion[] = [
  ...Array.from({ length: 30 }, (_, i): TQuestion => ({ id: 1 + i, type: 'open', you: `open ${1 + i}?`, name: `open ${1 + i} of {name}?` })),
  ...Array.from({ length: 8 }, (_, i): TQuestion => ({ id: 31 + i, type: 'yes_no', you: `yes ${31 + i}?`, name: `yes ${31 + i} of {name}?` })),
  ...Array.from({ length: 12 }, (_, i): TQuestion => ({ id: 41 + i, type: 'who_of_two', you: `who ${41 + i}?`, name: `who ${41 + i}?` })),
  ...Array.from({ length: 3 }, (_, i): TQuestion => ({ id: 61 + i, type: 'choice', question: `choice ${61 + i}?`, options: ['A', 'B', 'C'] })),
];
const MODES = ['flash', 'dilemma', 'ultime'] as const;

const mount = (mode: 'flash' | 'dilemma' | 'ultime' = 'flash', options: TTestAppOptions = {}) =>
  renderWithApp(<IntroView />, { draft: { roster, mode }, questions: BANK, ...options });
const start = () => screen.getByTestId('intro-next');

describe('IntroView', () => {
  beforeEach(() => {
    navigate.mockClear();
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the title as a heading, the stage and the Start button', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1, name: en['intro.flash.title'] })).toBeInTheDocument();
    expect(screen.getByTestId('intro-stage')).toBeInTheDocument();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.start']);
    expect(screen.getByRole('button', { name: en['common.start'] })).toBe(screen.getByTestId('intro-next'));
  });

  it('Dilemma: shows its own title as a heading, its scene and the Start button', () => {
    mount('dilemma');
    expect(screen.getByRole('heading', { level: 1, name: en['intro.dilemma.title'] })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: en['intro.flash.title'] })).not.toBeInTheDocument();
    const stage = screen.getByTestId('intro-stage');
    expect(stage).toBeInTheDocument();
    expect(stage).toHaveAccessibleName(en['intro.dilemma.alt']);
    expect(stage.querySelector('[data-track="verdict.1"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="heart.otters"]')).toBeNull();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.start']);
  });

  it('Ultime: shows its own title as a heading, its still scene and the Start button', () => {
    mount('ultime');
    expect(screen.getByRole('heading', { level: 1, name: en['intro.ultime.title'] })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: en['intro.flash.title'] })).not.toBeInTheDocument();
    const stage = screen.getByTestId('intro-stage');
    expect(stage).toHaveAccessibleName(en['intro.ultime.alt']);
    expect(stage.querySelector('[data-track="row.1"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="row.4"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="heart.otters"]')).toBeNull();
    expect(stage.querySelector('[data-track="verdict.1"]')).toBeNull();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.start']);
  });

  it('is step 3 of 3: the meter in the top bar', () => {
    mount();
    const meter = screen.getByRole('progressbar');
    expect(meter).toHaveAttribute('aria-valuemin', '1');
    expect(meter).toHaveAttribute('aria-valuemax', '3');
    expect(meter).toHaveAttribute('aria-valuenow', '3');
    expect(meter.querySelectorAll('i.on')).toHaveLength(3);
  });

  it('the button reads "Start", not "Next", and keeps its test id', () => {
    mount();
    expect(screen.queryByRole('button', { name: en['common.next'] })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: en['common.start'] })).toBe(start());
  });

  it.each(MODES)('%s: Start begins a game of that mode and lands on Play, once even on a double tap', (mode) => {
    const view = mount(mode);
    const startGame = vi.spyOn(view.app.store, 'startGame');
    expect(view.app.store.get().game).toBeNull();
    fireEvent.click(start());
    fireEvent.click(start());
    expect(startGame).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({ to: '/play', replace: true });
    const game = view.app.store.get().game;
    expect(game?.ctx.mode).toBe(mode);
    expect(game?.ctx.roster).toEqual(roster);
    expect(game?.ctx.deck).toHaveLength(deckSizeFor(mode, 1));
    expect(game?.ctx.seq).toBe(0);
    expect('difficulty' in game!.ctx).toBe(false);
    expect('themes' in game!.ctx).toBe(false);
    expectSynced(view.app.store, view.app.api);
  });

  it('the deck holds ids and types the bank has, and the game is saved before the screen moves', () => {
    const view = mount('dilemma');
    let savedWhenLeaving: unknown = 'not called';
    navigate.mockImplementationOnce(() => {
      savedWhenLeaving = view.app.store.get().game;
    });
    fireEvent.click(start());
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(savedWhenLeaving).not.toBeNull();
    expect(savedWhenLeaving).not.toBe('not called');
    const deck = view.app.store.get().game!.ctx.deck;
    expect(deck.every((card) => card.type === 'who_of_two' && BANK.some((q) => q.id === card.id))).toBe(true);
    expect(new Set(deck.map((card) => card.id)).size).toBe(deck.length);
  });

  it('draws unseen questions first', () => {
    const seenIds = BANK.filter((q) => q.type === 'open' && q.id <= 20).map((q) => q.id);
    const view = mount('flash', { seed: { profile: { seenIds } } });
    fireEvent.click(start());
    const deck = view.app.store.get().game!.ctx.deck;
    expect(deck).toHaveLength(4);
    expect(deck.some((card) => seenIds.includes(card.id))).toBe(false);
  });

  it('plays the select sound once on a start, and nothing else', () => {
    mount();
    const play = vi.spyOn(soundEngine, 'play');
    play.mockClear();
    fireEvent.click(start());
    expect(play.mock.calls.map(([id]) => id)).toEqual(['sfx.select']);
  });

  it('a short draw (nothing to draw) opens the deck-empty sheet and starts nothing', () => {
    const view = mount('flash', { questions: [] });
    const play = vi.spyOn(soundEngine, 'play');
    play.mockClear();
    fireEvent.click(start());
    expect(screen.getByRole('dialog', { name: en['error.deckEmpty'] })).toBeInTheDocument();
    expect(en['error.deckEmpty']).toBe('No unseen questions left! Reshuffle the whole deck?');
    expect(view.app.store.get().game).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });

  it('Cancel closes the deck-empty sheet, starts nothing, and a new tap opens it again', () => {
    const view = mount('flash', { questions: [] });
    fireEvent.click(start());
    fireEvent.click(screen.getByRole('button', { name: en['common.cancel'] }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(view.app.store.get().game).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(start());
    expect(screen.getByRole('dialog', { name: en['error.deckEmpty'] })).toBeInTheDocument();
  });

  it('when every question has been seen, Confirm draws again ignoring the seen ids and starts', () => {
    const view = mount('flash', { seed: { profile: { seenIds: BANK.map((q) => q.id) } } });
    fireEvent.click(start());
    expect(screen.getByRole('dialog', { name: en['error.deckEmpty'] })).toBeInTheDocument();
    expect(view.app.store.get().game).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: en['common.confirm'] }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(view.app.store.get().game?.ctx).toMatchObject({ mode: 'flash' });
    expect(view.app.store.get().game?.ctx.deck).toHaveLength(4);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({ to: '/play', replace: true });
    expectSynced(view.app.store, view.app.api);
  });

  it('a short but not empty draw still starts, with the cards there are (only an empty draw opens the sheet)', () => {
    const view = mount('flash', { questions: BANK.filter((q) => q.type === 'open' && q.id <= 2) });
    fireEvent.click(start());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(view.app.store.get().game?.ctx.deck).toHaveLength(2);
    expect(navigate).toHaveBeenCalledWith({ to: '/play', replace: true });
  });

  it('Back goes to Mode', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: en['common.back'] }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({ to: '/mode' });
  });
});

describe('scriptFor', () => {
  it('gives the Flash script for Flash, the Dilemma script for Dilemma and the Ultime script for Ultime', () => {
    expect(scriptFor('flash')).toBe(flash);
    expect(scriptFor('dilemma')).toBe(dilemma);
    expect(scriptFor('ultime')).toBe(ultime);
  });

  it.each(['flash', 'dilemma', 'ultime'] as const)('%s: gives a script whose mode is the mode asked', (mode) => {
    expect(scriptFor(mode)).toBeDefined();
    expect(scriptFor(mode).mode).toBe(mode);
  });
});
