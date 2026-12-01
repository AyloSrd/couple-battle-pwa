import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { en } from '@/data/strings.en';
import { renderWithApp } from '@/test/renderApp';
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

const mount = (mode: 'flash' | 'dilemma' | 'ultime' = 'flash') => renderWithApp(<IntroView />, { draft: { roster, mode } });

describe('IntroView', () => {
  beforeEach(() => {
    navigate.mockClear();
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
  });

  it('shows the title as a heading, the stage and the Next button', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1, name: en['intro.flash.title'] })).toBeInTheDocument();
    expect(screen.getByTestId('intro-stage')).toBeInTheDocument();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.next']);
    expect(screen.getByRole('button', { name: en['common.next'] })).toBe(screen.getByTestId('intro-next'));
  });

  it('Dilemma: shows its own title as a heading, its scene and the Next button', () => {
    mount('dilemma');
    expect(screen.getByRole('heading', { level: 1, name: en['intro.dilemma.title'] })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: en['intro.flash.title'] })).not.toBeInTheDocument();
    const stage = screen.getByTestId('intro-stage');
    expect(stage).toBeInTheDocument();
    expect(stage).toHaveAccessibleName(en['intro.dilemma.alt']);
    expect(stage.querySelector('[data-track="verdict.1"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="heart.otters"]')).toBeNull();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.next']);
  });

  it('Ultime: shows its own title as a heading, its still scene and the Next button', () => {
    mount('ultime');
    expect(screen.getByRole('heading', { level: 1, name: en['intro.ultime.title'] })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: en['intro.flash.title'] })).not.toBeInTheDocument();
    const stage = screen.getByTestId('intro-stage');
    expect(stage).toHaveAccessibleName(en['intro.ultime.alt']);
    expect(stage.querySelector('[data-track="row.1"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="row.4"]')).not.toBeNull();
    expect(stage.querySelector('[data-track="heart.otters"]')).toBeNull();
    expect(stage.querySelector('[data-track="verdict.1"]')).toBeNull();
    expect(screen.getByTestId('intro-next')).toHaveTextContent(en['common.next']);
  });

  it('Ultime: Next opens Difficulty, once even on a double tap', () => {
    mount('ultime');
    fireEvent.click(screen.getByTestId('intro-next'));
    fireEvent.click(screen.getByTestId('intro-next'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/difficulty' }));
  });

  it('Dilemma: Next opens Difficulty, once even on a double tap', () => {
    mount('dilemma');
    fireEvent.click(screen.getByTestId('intro-next'));
    fireEvent.click(screen.getByTestId('intro-next'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/difficulty' }));
  });

  it('Next opens Difficulty, once even on a double tap', () => {
    mount();
    fireEvent.click(screen.getByTestId('intro-next'));
    fireEvent.click(screen.getByTestId('intro-next'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: '/difficulty' }));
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
