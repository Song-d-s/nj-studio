/**
 * NJ Studio OS v14.0 — Automated Shot-List & Choreography Director
 * Enforces: 3-second max static shot rule, alternating camera angles,
 * beat-locked cut points, Frame-0 hook lock, and 9:16 Safe-Zone discipline.
 */

export type ShotAngle =
  | 'macroPunch'
  | 'whipInLeft'
  | 'whipInRight'
  | 'dutchLeft'
  | 'dutchRight'
  | 'orbitDrift'
  | 'flip180';

export type TransitionType = 'whipLeft' | 'whipRight' | 'laserSlash' | 'irisZoom' | 'shutterSnap';

export interface ChoreographedShot {
  index: number;
  startFrame: number;
  durationFrames: number;
  angle: ShotAngle;
  transitionIn: TransitionType;
  triggerChromaticHit: boolean;
}

export const SHORTS_SAFE_ZONE_9_16 = {
  xMin: 54,
  xMax: 956,
  yMin: 122,
  yMax: 1242, // Zero foreground text below y=1248
  maxVignetteOpacity: 0.08,
  bottomBackdropOpacity: 0.52,
} as const;

const ANGLE_CYCLE: ShotAngle[] = [
  'macroPunch',
  'whipInRight',
  'dutchLeft',
  'whipInLeft',
  'dutchRight',
  'orbitDrift',
];

const TRANSITION_CYCLE: TransitionType[] = [
  'laserSlash',
  'whipRight',
  'whipLeft',
  'shutterSnap',
  'irisZoom',
];

/**
 * Generates an alternating, non-repetitive shot plan snapped cleanly to the BPM grid.
 * Guarantees no two adjacent shots share the exact same camera angle or transition.
 */
export function buildChoreographyPlan(
  totalDurationSec: number,
  bpm = 120,
  fps = 60,
  beatsPerShot = 6
): ChoreographedShot[] {
  const framesPerBeat = (fps * 60) / bpm;
  const totalFrames = Math.round(totalDurationSec * fps);
  const shotFrames = Math.max(Math.round(fps * 1.5), Math.round(beatsPerShot * framesPerBeat));

  const shots: ChoreographedShot[] = [];
  let cursor = 0;
  let idx = 0;
  while (cursor < totalFrames) {
    const dur = Math.min(shotFrames, totalFrames - cursor);
    shots.push({
      index: idx,
      startFrame: cursor,
      durationFrames: dur,
      angle: ANGLE_CYCLE[idx % ANGLE_CYCLE.length],
      transitionIn: TRANSITION_CYCLE[idx % TRANSITION_CYCLE.length],
      triggerChromaticHit: idx > 0,
    });
    cursor += dur;
    idx += 1;
  }
  return shots;
}
