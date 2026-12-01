import { describe, expect, it } from 'vitest';
import { Mode } from './types';

/** The mode ids are stable code names, stored in saved data (a game in progress, the best solo scores, the guidelines already seen): they never change with the names players read. */
describe('Mode ids', () => {
  it('are flash, dilemma and ultime, in this order', () => {
    expect(Mode).toEqual({ Flash: 'flash', Dilemma: 'dilemma', Ultime: 'ultime' });
    expect(Object.values(Mode)).toEqual(['flash', 'dilemma', 'ultime']);
  });
});
