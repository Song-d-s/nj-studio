/**
 * NJ STUDIO OS v6.2 — NARRATIVE PACING, J/L-CUTS & BEAT GRID ENGINE
 * Location: .\engine\audio\pacing_helpers.ts
 *
 * Implements Sections 8.5 & 8.3:
 *   - J-Cuts: 0.35s audio lead-in before scene cut
 *   - L-Cuts: 0.40s audio/reverb tail overhang into next scene
 *   - Breathing Room: 0.5–0.8s post-stat visual hold
 *   - Beat-Grid Snapping: ±33ms (1 frame) alignment to music downbeats
 *   - 48-Second Narrative Architecture breakdown
 */

export interface JCutResult {
  /** Video cut frame */
  videoCutFrame: number;
  /** Audio entrance frame (leads video by leadSeconds) */
  audioLeadFrame: number;
  /** Audio lead duration in frames */
  leadFrames: number;
}

export interface LCutResult {
  /** Video cut frame */
  videoCutFrame: number;
  /** Audio tail overhang frame */
  audioTailEndFrame: number;
  /** Tail duration in frames */
  tailFrames: number;
}

export interface BreathingRoomResult {
  /** Frame at which breathing room pause begins */
  pauseStartFrame: number;
  /** Frame at which next active scene beat resumes */
  resumeFrame: number;
  /** Total pause duration in frames */
  pauseFrames: number;
}

export interface BeatSnapResult {
  /** Original requested frame */
  originalFrame: number;
  /** Snapped frame aligned to music beat */
  snappedFrame: number;
  /** Timing difference in milliseconds */
  deltaMs: number;
  /** Exact beat number in song */
  beatIndex: number;
}

/**
 * Calculates a J-Cut where audio leads visual cut by 0.35s (10–11 frames @ 30fps).
 */
export function calculateJCut(
  videoCutFrame: number,
  leadSeconds: number = 0.35,
  fps: number = 30
): JCutResult {
  const leadFrames = Math.max(1, Math.round(leadSeconds * fps));
  const audioLeadFrame = Math.max(0, videoCutFrame - leadFrames);
  return {
    videoCutFrame,
    audioLeadFrame,
    leadFrames,
  };
}

/**
 * Calculates an L-Cut where ambient audio/SFX tail rings 0.40s (12 frames @ 30fps) into next scene.
 */
export function calculateLCut(
  videoCutFrame: number,
  tailSeconds: number = 0.40,
  fps: number = 30
): LCutResult {
  const tailFrames = Math.max(1, Math.round(tailSeconds * fps));
  const audioTailEndFrame = videoCutFrame + tailFrames;
  return {
    videoCutFrame,
    audioTailEndFrame,
    tailFrames,
  };
}

/**
 * Inserts breathing room (0.5s–0.8s) right after a major stat reveals to let visual weight land.
 */
export function calculateBreathingRoom(
  statLandFrame: number,
  pauseSeconds: number = 0.65,
  fps: number = 30
): BreathingRoomResult {
  const pauseFrames = Math.max(1, Math.round(pauseSeconds * fps));
  const resumeFrame = statLandFrame + pauseFrames;
  return {
    pauseStartFrame: statLandFrame,
    resumeFrame,
    pauseFrames,
  };
}

/**
 * Snaps a target frame to the nearest musical downbeat within ±33ms tolerance (1 frame @ 30fps).
 */
export function snapToBeatGrid(
  targetFrame: number,
  bpm: number,
  fps: number = 30,
  toleranceMs: number = 33
): BeatSnapResult {
  const secondsPerBeat = 60.0 / bpm;
  const framesPerBeat = secondsPerBeat * fps;

  // Closest beat index
  const beatIndex = Math.round(targetFrame / framesPerBeat);
  const idealFrame = Math.round(beatIndex * framesPerBeat);

  const deltaFrames = idealFrame - targetFrame;
  const deltaMs = (deltaFrames / fps) * 1000;

  // If within tolerance window (default ±33ms), snap to beat; otherwise maintain exact frame
  const snappedFrame = Math.abs(deltaMs) <= toleranceMs ? idealFrame : targetFrame;

  return {
    originalFrame: targetFrame,
    snappedFrame,
    deltaMs: Math.round(deltaMs),
    beatIndex,
  };
}

/**
 * Derives scene start frame dynamically from Whisper word timestamps:
 * (firstWordStartFrame - 3 frames) for tight J-cut snap with zero early drifting.
 */
export function deriveWhisperSceneCut(
  firstWordStartSec: number,
  fps: number = 30,
  leadFrames: number = 3
): number {
  const rawFrame = Math.round(firstWordStartSec * fps);
  return Math.max(0, rawFrame - leadFrames);
}

/**
 * The 48-Second Narrative Architecture (Problem-to-"Aha!" Compression)
 */
export const NARRATIVE_PACING_48S = {
  totalDurationSeconds: 48.0,
  totalFramesAt30Fps: 1440,
  phases: [
    {
      name: 'Hook',
      startSec: 0.0,
      endSec: 2.8,
      startFrame: 0,
      endFrame: 84,
      directive: 'Immediate visual anomaly + verbal hook at 0.00s. Zero intro logos.',
    },
    {
      name: 'Mechanism',
      startSec: 2.8,
      endSec: 12.0,
      startFrame: 84,
      endFrame: 360,
      directive: 'Stylized UI Reconstruction or crisp diagram explaining how it works.',
    },
    {
      name: 'Escalating Proof',
      startSec: 12.0,
      endSec: 28.0,
      startFrame: 360,
      endFrame: 840,
      directive: '3 escalating beats. Change visual state every 1.8–3.2s with J/L-cuts.',
    },
    {
      name: 'Breathing Room / Blackout Drop',
      startSec: 28.0,
      endSec: 30.5,
      startFrame: 840,
      endFrame: 915,
      directive: '0.5s silence drop or 0.6–0.8s minimal pause right after biggest stat.',
    },
    {
      name: 'The Aha! Twist & Palette Flip',
      startSec: 30.5,
      endSec: 42.0,
      startFrame: 915,
      endFrame: 1260,
      directive: 'Flip Obsidian -> Warm Archival Paper (or vice versa) to reset visual fatigue.',
    },
    {
      name: 'Seamless Loop Seam',
      startSec: 42.0,
      endSec: 48.0,
      startFrame: 1260,
      endFrame: 1440,
      directive: 'Final clause flows grammatically into Frame 0. Cut 0.15s after final word on #060709.',
    },
  ],
};

