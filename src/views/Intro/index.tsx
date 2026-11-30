import { useRef, type FC } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useT } from '@/shared/i18n';
import { useDraft } from '@/shared/session';
import { Mode, type TMode } from '@/shared/game';
import { Screen, TopBar, PixelButton } from '@/shared/Chrome';
import { dilemma } from './domain/dilemma';
import { flash } from './domain/flash';
import type { TScript } from './domain/script';
import { Stage } from './components/Stage';
import './view.css';

/** The storyboard that explains a mode, or null when the mode has none yet (the route skips the screen). */
export function scriptFor(mode: TMode): TScript | null {
  if (mode === Mode.Flash) return flash;
  return mode === Mode.Dilemma ? dilemma : null;
}

export const IntroView: FC = () => {
  const t = useT();
  const navigate = useNavigate();
  const { draft } = useDraft();
  // One-shot, like Difficulty's start: a second tap before the navigation lands does nothing.
  const leaving = useRef(false);

  // The route guard sends a missing mode to Setup (or past the screen); this keeps the types honest.
  const script = draft.mode ? scriptFor(draft.mode) : null;
  if (!script) return null;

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
