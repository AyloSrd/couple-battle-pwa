import type { FC } from 'react';
import { useT } from '@/shared/i18n';
import { useDraft } from '@/shared/session';
import { Mode, type TMode } from '@/shared/game';
import { Screen, TopBar, PixelButton, ProgressDots, Sheet } from '@/shared/Chrome';
import { dilemma } from './domain/dilemma';
import { flash } from './domain/flash';
import type { TScript } from './domain/script';
import { ultime } from './domain/ultime';
import { Stage } from './components/Stage';
import { useStartGame } from './utils/useStartGame';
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
  const { draft } = useDraft();
  const { start, deckEmpty, reshuffle, dismiss } = useStartGame();

  // The route guard sends a missing mode to Setup; this keeps the types honest.
  if (!draft.mode) return null;
  const script = scriptFor(draft.mode);

  return (
    <Screen className="cb-v-intro">
      <TopBar back="/mode">
        <ProgressDots total={3} current={2} />
      </TopBar>
      <h1 className="cb-title">{t(script.title)}</h1>
      <Stage script={script} />
      <PixelButton size="lg" sfx={null} className="cb-intro-next" onClick={start} data-testid="intro-next">
        {t('common.start')}
      </PixelButton>

      {deckEmpty && (
        <Sheet label={t('error.deckEmpty')}>
          <p className="cb-dialog__text">{t('error.deckEmpty')}</p>
          <div className="cb-row-2">
            <PixelButton variant="secondary" sfx={null} onClick={dismiss}>
              {t('common.cancel')}
            </PixelButton>
            <PixelButton sfx={null} onClick={reshuffle}>{t('common.confirm')}</PixelButton>
          </div>
        </Sheet>
      )}
    </Screen>
  );
};
