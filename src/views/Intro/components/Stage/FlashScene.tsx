import { Fragment, type FC } from 'react';
import { useT, type TStringKey } from '@/shared/i18n';
import type { TScript } from '../../domain/script';
import { Cast } from './Cast';
import { Track } from './Track';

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

/** Flash's scene: two sides, the phone passing over, hush bubbles, guesses, vote chips, points, crowns. */
export const FlashScene: FC<{ script: TScript }> = ({ script }) => {
  const t = useT();
  return (
    <>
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
      <Cast script={script} />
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
    </>
  );
};
