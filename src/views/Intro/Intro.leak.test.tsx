import { useState, type FC } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { useDraft } from '@/shared/session';
import { mountLeakChecked } from '@/test/leakHarness';
import { IntroView } from './index';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }));

const roster = [{ teamId: 't1', avatarId: 'otters' as const, players: ['A', 'B'] as [string, string] }];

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

    const { unmountAndAssertClean } = mountLeakChecked(<Seeded />);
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

    unmountAndAssertClean();
    cancels.forEach((cancel) => expect(cancel).toHaveBeenCalled());
  });
});
