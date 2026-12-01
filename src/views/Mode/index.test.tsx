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

  it('is step 2 of 3: the meter in the top bar', () => {
    renderWithApp(<ModeView />, { draft: { roster } });
    const meter = screen.getByRole('progressbar');
    expect(meter).toHaveAttribute('aria-valuemax', '3');
    expect(meter).toHaveAttribute('aria-valuenow', '2');
    expect(meter.querySelectorAll('i.on')).toHaveLength(2);
  });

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

  it('the card a player reads as "❓ Dilemma" starts the secret-answer game, "⚡ Flash" the pointing game, in the same order as before', () => {
    const view = renderWithApp(<ModeView />, { draft: { roster } });
    const names = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(names).toEqual(['❓ Dilemma', '⚡ Flash', en['mode.ultime.name']]);
    fireEvent.click(card('❓ Dilemma'));
    expect(view.app.draft.get().mode).toBe('flash');
    fireEvent.click(card('⚡ Flash'));
    expect(view.app.draft.get().mode).toBe('dilemma');
  });

  it.each([
    ['dilemma', en['mode.dilemma.name']],
    ['ultime', en['mode.ultime.name']],
  ])('%s is saved in the draft and opens /intro', (mode, name) => {
    const view = renderWithApp(<ModeView />, { draft: { roster } });
    fireEvent.click(card(name));
    expect(view.app.draft.get().mode).toBe(mode);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/intro' }));
    expect(navigate).not.toHaveBeenCalledWith(expect.objectContaining({ to: '/difficulty' }));
  });
});
