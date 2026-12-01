import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router';
import { en } from '@/data/strings.en';
import type { TQuestion } from '@/shared/questions';
import { createTestApp } from '@/test/renderApp';
import { routeTree } from '../routeTree.gen';

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['Ana', 'Bo'] as [string, string] }];
const BANK: TQuestion[] = Array.from({ length: 12 }, (_, i): TQuestion => ({ id: i + 1, type: 'open', you: `Question ${i + 1}?`, name: `Question ${i + 1} of {name}?` }));

/** The real route tree over a memory history, from `path`, with the app in the given state. */
function open(path: string, app = createTestApp({ questions: BANK, draft: { roster } })) {
  const router = createRouter({ routeTree, context: app, history: createMemoryHistory({ initialEntries: [path] }) });
  render(<RouterProvider router={router} />);
  return { app, router };
}
const where = (router: ReturnType<typeof open>['router']) => router.state.location.pathname;

describe('the flow: Mode → Intro → Play', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('a mode card opens the Intro, whose Start button begins the game and opens Play (no step in between)', async () => {
    const { app, router } = open('/mode');
    fireEvent.click((await screen.findByRole('heading', { level: 3, name: en['mode.flash.name'] })).closest('button')!);
    await waitFor(() => expect(where(router)).toBe('/intro'));
    expect(app.store.get().game).toBeNull();

    fireEvent.click(await screen.findByRole('button', { name: en['common.start'] }));
    await waitFor(() => expect(where(router)).toBe('/play'));
    expect(app.store.get().game?.ctx).toMatchObject({ mode: 'flash', roster });
    expect(app.store.get().game?.ctx.deck).toHaveLength(4);
  });

  it('Start replaces the Intro in the history: going back from Play lands on Mode', async () => {
    const { router } = open('/mode');
    fireEvent.click((await screen.findByRole('heading', { level: 3, name: en['mode.flash.name'] })).closest('button')!);
    await waitFor(() => expect(where(router)).toBe('/intro'));
    fireEvent.click(await screen.findByRole('button', { name: en['common.start'] }));
    await waitFor(() => expect(where(router)).toBe('/play'));
    router.history.back();
    await waitFor(() => expect(where(router)).toBe('/mode'));
  });

  it('Back on the Intro goes to Mode', async () => {
    const { router } = open('/intro', createTestApp({ questions: BANK, draft: { roster, mode: 'flash' } }));
    fireEvent.click(await screen.findByRole('button', { name: en['common.back'] }));
    await waitFor(() => expect(where(router)).toBe('/mode'));
  });

  it('a cold load of /difficulty is a not-found page, not a screen', async () => {
    const { router } = open('/difficulty', createTestApp({ questions: BANK, draft: { roster, mode: 'flash' } }));
    await waitFor(() => expect(router.state.status).toBe('idle'));
    expect(screen.queryByRole('button', { name: en['common.start'] })).not.toBeInTheDocument();
    expect(Object.keys(router.routesByPath)).not.toContain('/difficulty');
  });
});
