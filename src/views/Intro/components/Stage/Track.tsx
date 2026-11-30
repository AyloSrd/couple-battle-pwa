import type { CSSProperties, FC, ReactNode } from 'react';
import { at, propsOf, type TPose, type TScript, type TTrack } from '../../domain/script';

/**
 * The style of a pose, limited to what the track animates: `left`/`top` in percent of the stage,
 * `opacity`, `transform: scale(n)`. Used for the poster (React `style`) and for every animation frame.
 */
export function poseStyle(track: TTrack, pose: TPose, stage: TScript['stage']): CSSProperties {
  const props = propsOf(track);
  const style: CSSProperties = {};
  if (props.includes('x')) style.left = `${(pose.x / stage.w) * 100}%`;
  if (props.includes('y')) style.top = `${(pose.y / stage.h) * 100}%`;
  if (props.includes('opacity')) style.opacity = pose.opacity;
  if (props.includes('scale')) style.transform = `scale(${pose.scale})`;
  return style;
}

type TTrackProps = {
  script: TScript;
  id: string;
  className?: string;
  /** Decoration that assistive tech should skip (the countdown numerals). */
  hidden?: boolean;
  children?: ReactNode;
};

/** One storyboard element: it carries its track id and, as its base style, the pose at the poster moment. */
export const Track: FC<TTrackProps> = ({ script, id, className, hidden, children }) => {
  const track = script.tracks.find((candidate) => candidate.id === id);
  if (!track) return null;
  return (
    <div data-track={id} className={className} aria-hidden={hidden || undefined} style={poseStyle(track, at(track, script.poster), script.stage)}>
      {children}
    </div>
  );
};
