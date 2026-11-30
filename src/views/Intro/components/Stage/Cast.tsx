import type { FC } from 'react';
import { PlayerAvatar } from '@/shared/Chrome';
import type { TScript } from '../../domain/script';
import { Track } from './Track';

// Names are the same in every language.
const WHO = [
  { id: 'scarlett', name: 'Scarlett', teamId: 'otters', slot: 1 },
  { id: 'dave', name: 'Dave', teamId: 'otters', slot: 2 },
  { id: 'hazel', name: 'Hazel', teamId: 'squirrels', slot: 1 },
  { id: 'pip', name: 'Pip', teamId: 'squirrels', slot: 2 },
] as const;

/** The four players, an avatar and a name pill each; the script places them. Both scenes draw them. */
export const Cast: FC<{ script: TScript }> = ({ script }) => (
  <>
    {WHO.map(({ id, name, teamId, slot }) => (
      <Track key={id} script={script} id={id} className="cb-intro-who">
        <PlayerAvatar teamId={teamId} slot={slot} name={name} teamLabel={teamId} />
        <span>{name}</span>
      </Track>
    ))}
  </>
);
