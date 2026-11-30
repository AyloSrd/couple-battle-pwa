import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { en } from '@/data/strings.en';
import { renderWithApp } from '@/test/renderApp';
import { flash } from './domain/flash';
import { IntroView, scriptFor } from './index';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}));

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];

const mount = () => renderWithApp(<IntroView />, { draft: { roster, mode: 'flash' } });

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
  it('gives the Flash script and nothing for the other modes', () => {
    expect(scriptFor('flash')).toBe(flash);
    expect(scriptFor('dilemma')).toBeNull();
    expect(scriptFor('ultime')).toBeNull();
  });
});
