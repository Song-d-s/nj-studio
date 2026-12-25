import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_LAUNCH_BEAT, beatPulse } from '../beatGrid';

export type CameraAnglePreset =
  | 'orbitDrift'
  | 'dutchLeft'
  | 'dutchRight'
  | 'macroPunch'
  | 'whipInLeft'
  | 'whipInRight'
  | 'flip180';

export interface NullCamera3DProps {
  children: React.ReactNode;
  preset?: CameraAnglePreset;
  /** Enable subtle 120 BPM beat-synced micro-zoom pulse (default true). */
  beatZoomPulse?: boolean;
  bpm?: number;
  /** Trigger an Alight Motion micro-shake at this local frame (optional). */
  shakeAtFrame?: number;
  shakeIntensity?: number;
  baseZoom?: number;
}

/**
 * Alight Motion / After Effects 3D Null-Camera Rig for Remotion.
 * Wraps any scene to add deterministic 3D perspective angles, whip-ins, beat-synced zoom punches,
 * and impact micro-shakes with zero edge clipping.
 */
export const NullCamera3D: React.FC<NullCamera3DProps> = ({
  children,
  preset = 'orbitDrift',
  beatZoomPulse = true,
  bpm = 120,
  shakeAtFrame,
  shakeIntensity = 14,
  baseZoom = 1.04,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.8 },
  });

  let yaw = Math.sin(t * 1.4) * 2.4;
  let pitch = Math.cos(t * 1.1) * 1.4;
  let roll = Math.sin(t * 1.2) * 1.0;
  let zoom = baseZoom;
  let tx = 0;
  let ty = 0;

  if (preset === 'dutchLeft') {
    roll += -4.5;
    yaw += -3.2;
    zoom += 0.08;
  } else if (preset === 'dutchRight') {
    roll += 4.5;
    yaw += 3.2;
    zoom += 0.08;
  } else if (preset === 'macroPunch') {
    zoom += interpolate(enter, [0, 1], [0.28, 0.10]);
  } else if (preset === 'whipInLeft') {
    tx += interpolate(enter, [0, 1], [-240, 0]);
    yaw += interpolate(enter, [0, 1], [-18, 0]);
    zoom += interpolate(enter, [0, 1], [0.22, 0.04]);
  } else if (preset === 'whipInRight') {
    tx += interpolate(enter, [0, 1], [240, 0]);
    yaw += interpolate(enter, [0, 1], [18, 0]);
    zoom += interpolate(enter, [0, 1], [0.22, 0.04]);
  } else if (preset === 'flip180') {
    roll = interpolate(enter, [0, 1], [180, 0]);
    zoom += interpolate(enter, [0, 1], [0.35, 0.04]);
  }

  if (beatZoomPulse) {
    const pulse = beatPulse(frame, { ...DEFAULT_LAUNCH_BEAT, bpm, fps }, 7.5, 1);
    zoom += pulse * 0.028;
  }

  if (shakeAtFrame !== undefined && frame >= shakeAtFrame && frame <= shakeAtFrame + 8) {
    const decay = 1 - (frame - shakeAtFrame) / 8;
    tx += Math.sin(frame * 3.1) * shakeIntensity * decay;
    ty += Math.cos(frame * 2.7) * shakeIntensity * 0.75 * decay;
  }

  // Auto edge-guard overscan so rotated corners never reveal black gaps
  const safeZoom = zoom * (1 + 0.015 * (Math.abs(yaw) + Math.abs(pitch)) + 0.014 * Math.abs(roll % 45));

  return (
    <AbsoluteFill style={{ perspective: 1300, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${tx}px, ${ty}px, 0px) scale(${safeZoom}) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
