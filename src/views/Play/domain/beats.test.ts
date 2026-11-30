import { describe, expect, it } from 'vitest';
import { GOLDEN_CASES } from '@/test/goldenTrace';
import { playScripted } from '@/test/scriptedGames';
import { boardBlockLength, countedValue, previousScores } from './beats';
import { isAt } from './machine';

describe('previousScores — the scoreboard tally starts from the previous board', () => {
  it('on every board of every scripted game: the totals the previous board showed (zeros on the first)', () => {
    const seen = { boards: 0, halfway: 0, scored: 0 };
    for (const c of GOLDEN_CASES) {
      let last: Record<string, number> | null = null;
      for (const game of playScripted(c)) {
        if (!isAt(game, 'scoreboard')) continue;
        seen.boards++;
        if (game.step.resumeQ !== undefined) seen.halfway++;
        if (last && Object.values(last).some((n) => n > 0)) seen.scored++;
        const start = Object.fromEntries(game.ctx.roster.map((t) => [t.teamId, 0]));
        expect(previousScores(game.ctx, boardBlockLength(game)), c.name).toEqual(last ?? start);
        last = Object.fromEntries(game.ctx.roster.map((t) => [t.teamId, game.ctx.scores[t.teamId] ?? 0]));
      }
    }
    // the net covers Flash boards, the halfway board and boards that start from real points
    expect(seen.boards).toBeGreaterThan(5);
    expect(seen.halfway).toBeGreaterThan(0);
    expect(seen.scored).toBeGreaterThan(0);
  });

  it('a history that does not add up to the scores (an old snapshot) gives null: no tally', () => {
    const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];
    const entry = { teamId: 't1', stage: 'flash' as const, round: 0, points: 2, max: 2 };
    expect(previousScores({ roster, scores: { t1: 6 }, history: [entry] }, 1)).toBeNull();
    expect(previousScores({ roster, scores: { t1: 2 }, history: [entry] }, 3)).toBeNull();
    expect(previousScores({ roster, scores: { t1: 2 }, history: [entry, { ...entry, points: 0 }] }, 1)).toEqual({ t1: 2 });
  });
});

describe('countedValue', () => {
  it('counts one point a step and stops at the target', () => {
    expect([0, 1, 2, 3, 9].map((k) => countedValue(4, 6, k))).toEqual([4, 5, 6, 6, 6]);
  });
});
