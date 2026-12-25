/**
 * NJ Studio OS v13.3 — Beat-Grid Scheduler (120 BPM / Any BPM)
 * Locks every cut, bounce, wave, snip, and typography hit to exact musical transients.
 */

export interface BeatConfig {
  bpm: number;
  fps: number;
  offsetFrames?: number;
}

export const DEFAULT_LAUNCH_BEAT: BeatConfig = {
  bpm: 120,
  fps: 60,
  offsetFrames: 0,
};

/** Converts a musical beat number (e.g., 0, 0.5, 1, 4, 8.25) into an exact frame index. */
export function beatToFrame(beat: number, cfg: BeatConfig = DEFAULT_LAUNCH_BEAT): number {
  const framesPerBeat = (cfg.fps * 60) / cfg.bpm;
  return Math.round((cfg.offsetFrames ?? 0) + beat * framesPerBeat);
}

/** Converts a [startBeat, endBeat] pair into { from, durationInFrames } for Remotion <Sequence>. */
export function beatRange(
  startBeat: number,
  endBeat: number,
  cfg: BeatConfig = DEFAULT_LAUNCH_BEAT
): { from: number; durationInFrames: number } {
  const from = beatToFrame(startBeat, cfg);
  const to = beatToFrame(endBeat, cfg);
  return { from, durationInFrames: Math.max(1, to - from) };
}

/** Returns 0..1 normalized progress within the current musical beat (great for repeating pulses). */
export function beatProgress(frame: number, cfg: BeatConfig = DEFAULT_LAUNCH_BEAT, subdivision = 1): number {
  const framesPerSub = ((cfg.fps * 60) / cfg.bpm) / subdivision;
  const f = Math.max(0, frame - (cfg.offsetFrames ?? 0));
  return (f % framesPerSub) / framesPerSub;
}

/** Sharp exponential decay spike (1.0 right on the beat, decaying cleanly to 0.0). */
export function beatPulse(
  frame: number,
  cfg: BeatConfig = DEFAULT_LAUNCH_BEAT,
  decay = 6.5,
  subdivision = 1
): number {
  const p = beatProgress(frame, cfg, subdivision);
  return Math.exp(-p * decay);
}

/** Standard 120 BPM / 30s (60-beat) Astra-style Launch Film Section Blueprint. */
export const LAUNCH_TIMELINE_60_BEATS = {
  wordmarkAndWall: { startBeat: 0, endBeat: 6 },       // 0.0s - 3.0s
  dockAndLensDive: { startBeat: 6, endBeat: 14 },      // 3.0s - 7.0s
  viewfinderNLE: { startBeat: 14, endBeat: 22 },       // 7.0s - 11.0s
  promptWaveAndRibbon: { startBeat: 22, endBeat: 32 }, // 11.0s - 16.0s
  materialMorphAndTap: { startBeat: 32, endBeat: 38 }, // 16.0s - 19.0s
  rapidShowcaseWheel: { startBeat: 38, endBeat: 54 },  // 19.0s - 27.0s
  endCardSlogan: { startBeat: 54, endBeat: 60 },       // 27.0s - 30.0s
} as const;
