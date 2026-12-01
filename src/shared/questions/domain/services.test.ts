import { describe, expect, it } from 'vitest';
import { deckSizeFor, drawDeck, filterQuestions, modeQuestionTypes } from './services';
import type { TQuestion, TQuestionType } from './types';

const Q: TQuestion[] = [
  { id: 1, type: 'open', you: 'a', name: 'a of {name}' },
  { id: 2, type: 'who_of_two', you: 'b', name: 'b' },
  { id: 3, type: 'yes_no', you: 'c', name: 'c of {name}' },
  { id: 4, type: 'this_or_that', you: 'd', name: 'd of {name}' },
];

describe('filterQuestions', () => {
  it('returns all with no constraints', () => {
    expect(filterQuestions(Q, {})).toHaveLength(4);
  });

  it('filters by type', () => {
    const r = filterQuestions(Q, { types: ['who_of_two'] });
    expect(r.map((q) => q.id)).toEqual([2]);
  });

  it('treats an empty type list as no constraint', () => {
    expect(filterQuestions(Q, { types: [] })).toHaveLength(4);
  });

  it('excludes seen ids', () => {
    expect(filterQuestions(Q, { excludeIds: [1, 4] }).map((q) => q.id)).toEqual([2, 3]);
  });

  it('treats an empty exclude list as no constraint', () => {
    expect(filterQuestions(Q, { excludeIds: [] })).toHaveLength(4);
  });

  it('combines types and excluded ids (AND)', () => {
    const r = filterQuestions(Q, { types: ['open', 'yes_no'], excludeIds: [1] });
    expect(r.map((q) => q.id)).toEqual([3]);
  });

  it('keeps the order of the bank', () => {
    expect(filterQuestions(Q, { types: ['this_or_that', 'open'] }).map((q) => q.id)).toEqual([1, 4]);
  });

  it('reads no label: a row that still carries a theme or a difficulty is kept or dropped on its type and id alone', () => {
    const labelled = [
      { id: 1, theme: 'money', difficulty: 'hard', type: 'open', you: 'a', name: 'a {name}' },
      { id: 2, theme: 'travel', difficulty: 'easy', type: 'open', you: 'b', name: 'b {name}' },
    ] as unknown as TQuestion[];
    expect(filterQuestions(labelled, { types: ['open'] }).map((q) => q.id)).toEqual([1, 2]);
    expect(filterQuestions(labelled, { excludeIds: [2] }).map((q) => q.id)).toEqual([1]);
  });
});

describe('modeQuestionTypes', () => {
  it('dilemma draws only who_of_two', () => {
    expect(modeQuestionTypes('dilemma')).toEqual(['who_of_two']);
  });
  it('flash (and Ultime\'s Flash segment) draw the open/this_or_that/yes_no set', () => {
    expect(modeQuestionTypes('flash')).toEqual(['open', 'this_or_that', 'yes_no']);
    expect(modeQuestionTypes('ultime')).toEqual(['open', 'this_or_that', 'yes_no']);
  });
});

describe('drawDeck', () => {
  // Deterministic rng: always 0 → Fisher-Yates leaves order effectively stable.
  const rng0 = () => 0;

  it('draws only mode-compatible types and respects size', () => {
    const deck = drawDeck(Q, { mode: 'dilemma', seenIds: [], size: 5 }, rng0);
    expect(deck.every((q) => q.type === 'who_of_two')).toBe(true);
    expect(deck).toHaveLength(1); // only one who_of_two in the fixture
  });

  it('excludes seen ids', () => {
    const deck = drawDeck(Q, { mode: 'flash', seenIds: [1], size: 10 }, rng0);
    expect(deck.some((q) => q.id === 1)).toBe(false);
  });

  it('caps at the requested size', () => {
    const deck = drawDeck(Q, { mode: 'flash', seenIds: [], size: 1 }, rng0);
    expect(deck).toHaveLength(1);
  });

  it('is empty when nothing is left once the seen ids are out', () => {
    expect(drawDeck(Q, { mode: 'dilemma', seenIds: [2], size: 5 }, rng0)).toEqual([]);
  });

  it('draws the same deck for the same rng', () => {
    const seeded = () => {
      let a = 7;
      return () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
    };
    const ids = (deck: TQuestion[]) => deck.map((q) => q.id);
    expect(ids(drawDeck(Q, { mode: 'flash', seenIds: [], size: 3 }, seeded()))).toEqual(ids(drawDeck(Q, { mode: 'flash', seenIds: [], size: 3 }, seeded())));
  });
});

describe('drawDeck, a row\'s level never changes the draw', () => {
  const rng0 = () => 0;
  const labelled = (id: number, type: TQuestionType, difficulty: string, theme: string) =>
    ({ id, theme, difficulty, type, you: 'q', name: 'q of {name}' }) as unknown as TQuestion;
  const THEMES = ['childhood', 'money', 'travel', 'loveIntimacy'];
  /** 30 rows of each classic type, every one of them `hard` (the old rapid-fire rule would have left them all out). */
  const bank = (difficulty: string, theme: (i: number) => string = () => 'childhood'): TQuestion[] =>
    (['open', 'this_or_that', 'yes_no', 'who_of_two'] as const).flatMap((type, t) =>
      Array.from({ length: 30 }, (_, i) => labelled(t * 30 + i + 1, type, difficulty, theme(i))),
    );

  it.each(['flash', 'dilemma', 'ultime'] as const)('%s: a bank made only of hard rows fills the deck', (mode) => {
    const size = deckSizeFor(mode, 2);
    const deck = drawDeck(bank('hard'), { mode, seenIds: [], size }, rng0);
    expect(deck).toHaveLength(size);
  });

  it.each(['easy', 'medium', 'hard'])('Ultime: an all-%s bank gives the same deck, rapid-fire included', (difficulty) => {
    const reference = drawDeck(bank('easy'), { mode: 'ultime', seenIds: [], size: deckSizeFor('ultime', 3) }, rng0).map((q) => q.id);
    const deck = drawDeck(bank(difficulty), { mode: 'ultime', seenIds: [], size: deckSizeFor('ultime', 3) }, rng0);
    expect(deck.map((q) => q.id)).toEqual(reference);
    expect(deck.slice(9).every((q) => q.type === 'open')).toBe(true);
  });

  it('a row\'s theme never changes the draw either (Love & Intimacy rows are drawn like any other)', () => {
    const plain = drawDeck(bank('easy'), { mode: 'flash', seenIds: [], size: 4 }, rng0).map((q) => q.id);
    const mixed = drawDeck(bank('easy', (i) => THEMES[i % THEMES.length]!), { mode: 'flash', seenIds: [], size: 4 }, rng0).map((q) => q.id);
    expect(mixed).toEqual(plain);
    const onlyIntimacy = drawDeck(bank('easy', () => 'loveIntimacy'), { mode: 'dilemma', seenIds: [], size: 10 }, rng0);
    expect(onlyIntimacy).toHaveLength(10);
  });
});

describe('drawDeck — ultime', () => {
  const rng0 = () => 0;
  const TYPES: Exclude<TQuestionType, 'choice'>[] = ['open', 'this_or_that', 'yes_no', 'who_of_two'];
  // 30 questions of every type → 120, ids 1..120.
  const POOL: TQuestion[] = TYPES.flatMap((type, t) =>
    Array.from({ length: 30 }, (_, i) => ({ id: t * 30 + i + 1, type, you: 'q', name: 'q of {name}' })),
  );
  const draw = (couples = 2, questions = POOL) =>
    drawDeck(questions, { mode: 'ultime', seenIds: [], size: deckSizeFor('ultime', couples) }, rng0);

  it('lays out Flash types, then 5 who_of_two, then open rapid-fire', () => {
    const deck = draw();
    expect(deck).toHaveLength(deckSizeFor('ultime', 2));
    expect(deck.slice(0, 4).every((q) => q.type !== 'who_of_two')).toBe(true);
    expect(deck.slice(4, 9).every((q) => q.type === 'who_of_two')).toBe(true);
    expect(deck.slice(9).every((q) => q.type === 'open')).toBe(true);
  });

  it('never draws the same question twice across segments', () => {
    const ids = draw(4).map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('returns an empty deck when a segment is short, rather than shifting rounds', () => {
    const fewDilemmas = POOL.filter((q) => q.type !== 'who_of_two' || q.id % 10 === 1);
    expect(draw(2, fewDilemmas)).toEqual([]);
  });

  it('returns an empty deck when rapid-fire is short: open questions are all it can draw from', () => {
    const fewOpen = POOL.filter((q) => q.type !== 'open' || q.id <= 6);
    expect(draw(2, fewOpen)).toEqual([]);
  });
});
