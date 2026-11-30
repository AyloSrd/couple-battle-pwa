import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { en } from '@/data/strings.en';
import { renderWithApp } from '@/test/renderApp';
import { ModeView } from './index';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}));

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];

/** The card is the button that holds the mode's name heading. */
const card = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('button')!;

describe('ModeView', () => {
  beforeEach(() => navigate.mockClear());

  it('navigates nowhere until a card is picked', () => {
    renderWithApp(<ModeView />, { draft: { roster } });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('Flash is saved in the draft and opens the Intro', () => {
    const view = renderWithApp(<ModeView />, { draft: { roster } });
    fireEvent.click(card(en['mode.flash.name']));
    expect(view.app.draft.get().mode).toBe('flash');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/intro' }));
  });

  it.each([
    ['dilemma', en['mode.dilemma.name']],
    ['ultime', en['mode.ultime.name']],
  ])('%s is saved in the draft and opens /intro (the route guard forwards a mode without a script)', (mode, name) => {
    const view = renderWithApp(<ModeView />, { draft: { roster } });
    fireEvent.click(card(name));
    expect(view.app.draft.get().mode).toBe(mode);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/intro' }));
    expect(navigate).not.toHaveBeenCalledWith(expect.objectContaining({ to: '/difficulty' }));
  });
});
