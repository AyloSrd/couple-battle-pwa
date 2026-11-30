import type { FC } from 'react';
import { useT } from '@/shared/i18n';
import type { TScript } from '../../domain/script';
import { Cast } from './Cast';
import { Track } from './Track';

const COUPLES = [1, 2] as const;
const COUNT = [3, 2, 1] as const;
// Names are the same in every language: who pointed at whom, all four at the same instant.
const POINTS = [
  { who: 'scarlett', at: 'Dave' },
  { who: 'dave', at: 'Dave' },
  { who: 'hazel', at: 'Pip' },
  { who: 'pip', at: 'Hazel' },
] as const;
const CROWNS = ['scarlett', 'dave'] as const;

/** Dilemma's scene: one question, a 3-2-1, four players pointing at once, then one couple at a time. */
export const DilemmaScene: FC<{ script: TScript }> = ({ script }) => {
  const t = useT();
  return (
    <>
      {COUPLES.map((n) => (
        <Track key={n} script={script} id={`panel.${n}`} className={`cb-intro-panel cb-intro-panel--${n}`} />
      ))}
      {COUPLES.map((n) => (
        <div key={n} className={`cb-intro-couple cb-intro-couple--${n}`}>
          {t('howto.couple', { n })}
        </div>
      ))}
      <Cast script={script} />
      <Track script={script} id="card" className="cb-intro-card cb-intro-card--dilemma">
        <small>{t('intro.question', { n: 1 })}</small>
        {t('intro.dilemma.q')}
      </Track>
      <Track script={script} id="phone" className="cb-intro-phone">
        <div className="cb-intro-label">?</div>
      </Track>
      {COUNT.map((n) => (
        <Track key={n} script={script} id={`count.${n}`} className="cb-intro-count" hidden>
          {n}
        </Track>
      ))}
      {POINTS.map(({ who, at }) => (
        <Track key={who} script={script} id={`point.${who}`} className={`cb-intro-point cb-intro-point--${who}`}>
          {`👉 ${at}`}
        </Track>
      ))}
      {COUPLES.map((n) => (
        <div key={n} className={`cb-intro-verdict-row cb-intro-verdict-row--${n}`}>
          <Track script={script} id={`verdict.${n}`} className={`cb-intro-verdict cb-intro-verdict--${n}`}>
            {t(n === 1 ? 'resolve.match' : 'resolve.miss')}
          </Track>
        </div>
      ))}
      {CROWNS.map((who) => (
        <Track key={who} script={script} id={`crown.${who}`} className={`cb-intro-crown cb-intro-crown--${who}`}>
          👑
        </Track>
      ))}
    </>
  );
};
