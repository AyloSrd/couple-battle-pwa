import { useState, type FC } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { useDraft } from '@/shared/session';
import type { TQuestion } from '@/shared/questions';
import { mountLeakChecked } from '@/test/leakHarness';
import { IntroView } from './index';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }));

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];

/** Enough questions to start a Flash game. */
const bank: TQuestion[] = Array.from({ length: 12 }, (_, i): TQuestion => ({ id: i + 1, type: 'open', you: `q${i + 1}?`, name: `q${i + 1} of {name}?` }));

/** The draft as Setup + Mode leave it, set before the view first renders. */
const Seeded: FC = () => {
  const { draftStore } = useDraft();
  useState(() => draftStore.set({ roster, mode: 'flash' }));
  return <IntroView />;
};

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'animate');
  navigate.mockClear();
});

describe('IntroView: leak check (StrictMode, fake timers)', () => {
  it('cancels every animation and leaves no timer or listener after a full visit', () => {
    const cancels: ReturnType<typeof vi.fn>[] = [];
    Object.defineProperty(Element.prototype, 'animate', {
      configurable: true,
      writable: true,
      value: vi.fn(() => {
        const cancel = vi.fn();
        cancels.push(cancel);
        return { cancel, currentTime: 0 };
      }),
    });

    const { unmountAndAssertClean, app } = mountLeakChecked(<Seeded />, { questions: bank });
    expect(screen.getByTestId('intro-stage')).toBeInTheDocument();
    expect(cancels.length).toBeGreaterThanOrEqual(40);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    fireEvent.click(screen.getByTestId('intro-step-next'));
    fireEvent.click(screen.getByTestId('intro-step-prev'));
    fireEvent.click(screen.getByTestId('intro-next'));
    fireEvent.click(screen.getByTestId('intro-next'));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({ to: '/play', replace: true });
    expect(app.store.get().game?.ctx).toMatchObject({ mode: 'flash' });

    unmountAndAssertClean();
    cancels.forEach((cancel) => expect(cancel).toHaveBeenCalled());
  });
});
