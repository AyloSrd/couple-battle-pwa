import { useRef, type FC } from 'react';
import { useT } from '@/shared/i18n';
import { usePrefersReducedMotion } from '@/shared/Chrome';
import { Mode, type TMode } from '@/shared/game';
import { stepAt, stepStart, type TScript } from '../../domain/script';
import { Captions } from './Captions';
import { DilemmaScene } from './DilemmaScene';
import { FlashScene } from './FlashScene';
import { Track } from './Track';
import { usePlay } from './usePlay';

// One scene per mode with a storyboard; a mode without one draws nothing.
const SCENES: Partial<Record<TMode, FC<{ script: TScript }>>> = {
  [Mode.Flash]: FlashScene,
  [Mode.Dilemma]: DilemmaScene,
};

/** A mode's storyboard as a picture: captions above, the animated scene in a cream box. */
export const Stage: FC<{ script: TScript }> = ({ script }) => {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  // Decided once, when the screen opens: still means the poster and the steps as a list.
  const reduced = usePrefersReducedMotion();
  const moving = !reduced && typeof Element.prototype.animate === 'function';
  const play = usePlay(root, script, moving);
  const Scene = SCENES[script.mode];

  // Arrows jump the running animations to the start of the neighbouring step, wrapping around.
  const handlePrev = () => {
    const count = script.captions.length;
    play.seek(stepStart(script, ((stepAt(script, play.now()) + count - 2) % count) + 1));
  };
  const handleNext = () => {
    play.seek(stepStart(script, (stepAt(script, play.now()) % script.captions.length) + 1));
  };

  return (
    <div ref={root} className="cb-intro">
      <Captions script={script} moving={moving} onPrev={handlePrev} onNext={handleNext} />
      <div className="cb-intro-stage" role="img" aria-label={t(script.alt)} data-testid="intro-stage">
        <Track script={script} id="stage" className="cb-intro-play">
          {Scene && <Scene script={script} />}
        </Track>
      </div>
    </div>
  );
};
