/**
 * NJ Studio OS v12.0 — Hyper-Kinetic Beat & Speed-Graph Timeline Helpers
 */

export interface BeatMap {
  fps: number;
  durationFrames: number;
  dropFrame: number;
  silenceStartFrame: number;
  silenceEndFrame: number;
  clickFrame: number;
  bgmTrack: string;
  sliceStartSec: number;
  sfxUsed: string[];
  beatFrames: number[];
}

/**
 * Returns a sharp 0 -> 1 -> 0 energy pulse on every detected beatFrame.
 * Instant 1-frame attack, crisp exponential decay over `decayFrames`.
 */
export function beatPulse(
  frame: number,
  beatFrames: number[],
  decayFrames: number = 14
): number {
  let maxPulse = 0;
  for (let i = 0; i < beatFrames.length; i++) {
    const bf = beatFrames[i];
    const dt = frame - bf;
    if (dt >= 0 && dt <= decayFrames) {
      const p = Math.exp((-dt / decayFrames) * 3.8);
      if (p > maxPulse) maxPulse = p;
    }
  }
  return maxPulse;
}

/**
 * Returns the index of the most recent beatFrame <= frame.
 */
export function activeBeatIndex(frame: number, beatFrames: number[]): number {
  let idx = 0;
  for (let i = 0; i < beatFrames.length; i++) {
    if (beatFrames[i] <= frame) idx = i;
    else break;
  }
  return idx;
}

/**
 * Violent speed-graph snap: ~85% of displacement in the first 16% of time,
 * followed by a silky asymptotic settle.
 */
export function hyperSnap(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 5.2);
}

/**
 * Aggressive S-curve whip for camera dives and mask transitions.
 */
export function whipCurve(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5
    ? 16 * c * c * c * c * c
    : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function localProgress(frame: number, start: number, duration: number): number {
  return clamp01((frame - start) / Math.max(1, duration));
}
