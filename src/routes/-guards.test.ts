import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter } from '@tanstack/react-router';
import { newGame } from '@/shared/game';
import { createTestApp, type TTestApp } from '@/test/renderApp';
import { routeTree } from '../routeTree.gen';

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];
const game = newGame({ roster, mode: 'dilemma', deck: [{ id: 1, type: 'who_of_two' }] });

/** Where a cold load of `path` lands, with the app in the given state (guards only, nothing rendered). */
async function land(path: string, app: TTestApp = createTestApp()) {
  const router = createRouter({ routeTree, context: app, history: createMemoryHistory({ initialEntries: [path] }) });
  await router.load();
  return router.state.location.pathname;
}

describe('route guards (beforeLoad → redirect)', () => {
  it('/mode needs a roster in the draft (a reload has lost it)', async () => {
    expect(await land('/mode')).toBe('/setup');
    expect(await land('/mode', createTestApp({ draft: { roster } }))).toBe('/mode');
  });

  it('has no /difficulty route: the flow is Setup, Mode, Intro, Play', () => {
    const router = createRouter({ routeTree, context: createTestApp() });
    expect(Object.keys(router.routesByPath).sort()).toEqual(['/', '/about', '/how-to-play', '/intro', '/legal', '/mode', '/play', '/settings', '/setup']);
  });

  it('/intro needs a roster and a mode; every mode (Flash, Dilemma, Ultime) has a script and stays on /intro', async () => {
    expect(await land('/intro')).toBe('/setup');
    expect(await land('/intro', createTestApp({ draft: { roster } }))).toBe('/setup');
    expect(await land('/intro', createTestApp({ draft: { roster, mode: 'flash' } }))).toBe('/intro');
    expect(await land('/intro', createTestApp({ draft: { roster, mode: 'dilemma' } }))).toBe('/intro');
    expect(await land('/intro', createTestApp({ draft: { roster, mode: 'ultime' } }))).toBe('/intro');
  });

  it('/play needs a game in the store — a finished one counts (Final screen, Rematch)', async () => {
    expect(await land('/play')).toBe('/');
    const running = createTestApp();
    running.store.startGame(game);
    expect(await land('/play', running)).toBe('/play');
    const finished = createTestApp();
    finished.store.startGame({ ...game, step: { kind: 'final' } });
    expect(await land('/play', finished)).toBe('/play');
  });

  it('/setup has no guard', async () => {
    expect(await land('/setup')).toBe('/setup');
  });
});
