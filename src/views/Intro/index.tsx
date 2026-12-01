import { useRef, type FC } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useT } from '@/shared/i18n';
import { useDraft } from '@/shared/session';
import { Mode, type TMode } from '@/shared/game';
import { Screen, TopBar, PixelButton } from '@/shared/Chrome';
import { dilemma } from './domain/dilemma';
import { flash } from './domain/flash';
import type { TScript } from './domain/script';
import { ultime } from './domain/ultime';
import { Stage } from './components/Stage';
import './view.css';

const SCRIPTS: Record<TMode, TScript> = {
  [Mode.Flash]: flash,
  [Mode.Dilemma]: dilemma,
  [Mode.Ultime]: ultime,
};

/** The storyboard that explains a mode. */
export function scriptFor(mode: TMode): TScript {
  return SCRIPTS[mode];
}

export const IntroView: FC = () => {
  const t = useT();
  const navigate = useNavigate();
  const { draft } = useDraft();
  // One-shot, like Difficulty's start: a second tap before the navigation lands does nothing.
  const leaving = useRef(false);

  // The route guard sends a missing mode to Setup; this keeps the types honest.
  if (!draft.mode) return null;
  const script = scriptFor(draft.mode);

  const handleNext = () => {
    if (leaving.current) return;
    leaving.current = true;
    navigate({ to: '/difficulty' });
  };

  return (
    <Screen className="cb-v-intro">
      <TopBar back="/mode" />
      <h1 className="cb-title">{t(script.title)}</h1>
      <Stage script={script} />
      <PixelButton size="lg" className="cb-intro-next" onClick={handleNext} data-testid="intro-next">
        {t('common.next')}
      </PixelButton>
    </Screen>
  );
};
