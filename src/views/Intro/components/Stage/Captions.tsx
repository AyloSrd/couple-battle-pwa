import type { FC } from 'react';
import { useT } from '@/shared/i18n';
import type { TScript } from '../../domain/script';
import { Track } from './Track';

type TCaptionsProps = { script: TScript; moving: boolean; onPrev: () => void; onNext: () => void };

/**
 * The step texts. Moving: `‹ caption ›`, one layer per step stacked in one cell (the cell is as tall as
 * the longest, so the picture never jumps) and the animation shows one at a time; the arrows jump
 * between steps. Still: all of them, as an ordered list.
 */
export const Captions: FC<TCaptionsProps> = ({ script, moving, onPrev, onNext }) => {
  const t = useT();
  if (!moving) {
    return (
      <div className="cb-intro-captions" data-testid="intro-captions">
        <ol className="cb-intro-steps" data-testid="intro-steps">
          {script.captions.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ol>
      </div>
    );
  }
  return (
    <div className="cb-intro-captions cb-intro-captions--moving" data-testid="intro-captions">
      <button
        type="button"
        className="cb-intro-step cb-intro-step--prev"
        data-testid="intro-step-prev"
        aria-label={t('intro.step.prev')}
        onClick={onPrev}
      >
        ‹
      </button>
      <div className="cb-intro-layers">
        {script.captions.map((key, index) => (
          <Track key={key} script={script} id={`caption.${index + 1}`} className="cb-intro-caption">
            {t(key)}
          </Track>
        ))}
      </div>
      <button
        type="button"
        className="cb-intro-step cb-intro-step--next"
        data-testid="intro-step-next"
        aria-label={t('intro.step.next')}
        onClick={onNext}
      >
        ›
      </button>
    </div>
  );
};
