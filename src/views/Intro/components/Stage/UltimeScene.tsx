import type { FC } from 'react';
import { useT, type TStringKey } from '@/shared/i18n';
import { ModeIcon } from '@/shared/Chrome';
import type { TScript } from '../../domain/script';
import { Track } from './Track';

const ROWS = [
  { n: 1, mode: 'flash', name: 'howto.flash.name', sub: 'intro.ultime.r1' },
  { n: 2, mode: 'flash', name: 'howto.flash.name', sub: 'intro.ultime.r2' },
  { n: 3, mode: 'dilemma', name: 'howto.dilemma.name', sub: 'intro.ultime.r3' },
  { n: 4, mode: null, name: 'intro.ultime.rapid', sub: 'intro.ultime.r4' },
] as const satisfies ReadonlyArray<{ n: number; mode: 'flash' | 'dilemma' | null; name: TStringKey; sub: TStringKey }>;

/** Ultime's scene: the programme as four rows (three rounds, then the rapid-fire final), nothing moves. */
export const UltimeScene: FC<{ script: TScript }> = ({ script }) => {
  const t = useT();
  return (
    <>
      {ROWS.map(({ n, mode, name, sub }) => (
        <Track key={n} script={script} id={`row.${n}`} className={mode ? 'cb-intro-row' : 'cb-intro-row cb-intro-row--final'}>
          <span className="cb-intro-badge" aria-hidden="true">
            {n}
          </span>
          {mode ? <ModeIcon mode={mode} size={46} className="cb-intro-row-icon" /> : <span className="cb-intro-row-icon cb-intro-row-crown">👑</span>}
          <div className="cb-intro-row-text">
            <small>{mode ? t('intro.ultime.round', { n }) : t('intro.ultime.final')}</small>
            <strong>{t(name)}</strong>
            <span>{t(sub)}</span>
          </div>
        </Track>
      ))}
    </>
  );
};
