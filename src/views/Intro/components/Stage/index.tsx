import { Fragment, useRef, type FC } from 'react';
import { useT, type TStringKey } from '@/shared/i18n';
import { PlayerAvatar, usePrefersReducedMotion } from '@/shared/Chrome';
import { stepAt, stepStart, type TScript } from '../../domain/script';
import { Captions } from './Captions';
import { Track } from './Track';
import { usePlay } from './usePlay';

// Names are the same in every language.
const WHO = [
  { id: 'scarlett', name: 'Scarlett', teamId: 'otters', slot: 1 },
  { id: 'dave', name: 'Dave', teamId: 'otters', slot: 2 },
  { id: 'hazel', name: 'Hazel', teamId: 'squirrels', slot: 1 },
  { id: 'pip', name: 'Pip', teamId: 'squirrels', slot: 2 },
] as const;

const ROUNDS = [
  { n: 1, question: 'intro.flash.q1', guess: 'intro.flash.guess1', answer: 'intro.flash.answer1', points: '+2 🦦' },
  { n: 2, question: 'intro.flash.q2', guess: 'intro.flash.guess2', answer: 'intro.flash.answer2', points: '+1 🐿️' },
] as const;

const CHIPS = [
  { id: 'exact', label: 'intro.vote.exact' },
  { id: 'close', label: 'intro.vote.close' },
  { id: 'miss', label: 'intro.vote.miss' },
] as const satisfies ReadonlyArray<{ id: string; label: TStringKey }>;

const ROWS = ['a', 'b'] as const;

/** Flash's storyboard as a picture: captions above, the animated scene in a cream box. */
export const Stage: FC<{ script: TScript }> = ({ script }) => {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  // Decided once, when the screen opens: still means the poster and the steps as a list.
  const reduced = usePrefersReducedMotion();
  const moving = !reduced && typeof Element.prototype.animate === 'function';
  const play = usePlay(root, script, moving);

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
          <Track script={script} id="side.a" className="cb-intro-side cb-intro-side--a">
            {t('howto.side.a')}
          </Track>
          <Track script={script} id="side.b" className="cb-intro-side cb-intro-side--b">
            {t('howto.side.b')}
          </Track>
          <Track script={script} id="split" className="cb-intro-split" />
          <Track script={script} id="heart.otters" className="cb-intro-heart cb-intro-heart--otters">
            💞
          </Track>
          <Track script={script} id="heart.squirrels" className="cb-intro-heart cb-intro-heart--squirrels">
            💞
          </Track>
          {WHO.map(({ id, name, teamId, slot }) => (
            <Track key={id} script={script} id={id} className="cb-intro-who">
              <PlayerAvatar teamId={teamId} slot={slot} name={name} teamLabel={teamId} />
              <span>{name}</span>
            </Track>
          ))}
          <Track script={script} id="phone" className="cb-intro-phone">
            <Track script={script} id="phone.q1" className="cb-intro-label">
              Q1
            </Track>
            <Track script={script} id="phone.q2" className="cb-intro-label">
              Q2
            </Track>
          </Track>
          {ROUNDS.flatMap(({ n, question }) =>
            ROWS.map((row) => (
              <Track key={`${row}${n}`} script={script} id={`card.${row}${n}`} className={`cb-intro-card cb-intro-card--${row}`}>
                <small>{t('intro.question', { n })}</small>
                {t(question)}
              </Track>
            )),
          )}
          {ROWS.map((row) => (
            <Track key={row} script={script} id={`hush.${row}`} className={`cb-intro-hush cb-intro-hush--${row}`}>
              🤫
            </Track>
          ))}
          {ROUNDS.map(({ n, guess, answer, points }) => (
            <Fragment key={n}>
              <Track script={script} id={`guess.${n}`} className={`cb-intro-guess cb-intro-guess--${n}`}>
                {t(guess)}
              </Track>
              <Track script={script} id={`answer.${n}`} className={`cb-intro-answer cb-intro-answer--${n}`}>
                🔓 {t(answer)}
              </Track>
              <Track script={script} id={`votes.${n}`} className="cb-intro-votes">
                {CHIPS.map(({ id, label }) => (
                  <Track key={id} script={script} id={`vote.${n}.${id}`} className={`cb-intro-chip cb-intro-chip--${id}`}>
                    {t(label)}
                  </Track>
                ))}
              </Track>
              <Track script={script} id={`points.${n}`} className={`cb-intro-points cb-intro-points--${n}`}>
                {points}
              </Track>
            </Fragment>
          ))}
          <Track script={script} id="crown.scarlett" className="cb-intro-crown cb-intro-crown--a">
            👑
          </Track>
          <Track script={script} id="crown.dave" className="cb-intro-crown cb-intro-crown--b">
            👑
          </Track>
        </Track>
      </div>
    </div>
  );
};
