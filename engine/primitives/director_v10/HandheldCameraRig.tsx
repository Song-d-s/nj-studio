import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export type HandheldMode =
  | 'subtle_gimbal'
  | 'handheld_phone'
  | 'drone_float'
  | 'pov_action';

export interface HandheldCameraRigProps {
  children: React.ReactNode;
  mode?: HandheldMode;
  intensity?: number;
  seed?: number;
  autoPad?: boolean;
  padRange?: [number, number];
}

const DEFAULT_SEED = 0x9e3779b9;

function mulberry32(a: number): () => number {
  let t = a >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function noise2D(x: number, y: number, rand: () => number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  const u = x * x * (3 - 2 * x);
  const v = y * y * (3 - 2 * y);
  const n00 = rand();
  const n01 = rand();
  const n10 = rand();
  const n11 = rand();
  const nx0 = n00 + u * (n10 - n00);
  const nx1 = n01 + u * (n11 - n01);
  return nx0 + v * (nx1 - nx0);
}

function harmonicDrift(frame: number, freq: number, amp: number, phase: number): number {
  return amp * Math.sin(frame * freq + phase);
}

const MODE_PRESETS: Record<HandheldMode, {
  posFreq: [number, number];
  posAmp: [number, number];
  rotFreq: number;
  rotAmp: number;
  basePad: [number, number];
}> = {
  subtle_gimbal: {
    posFreq: [0.008, 0.012],
    posAmp: [0.35, 0.28],
    rotFreq: 0.006,
    rotAmp: 0.04,
    basePad: [1.06, 1.08],
  },
  handheld_phone: {
    posFreq: [0.022, 0.031],
    posAmp: [1.8, 1.4],
    rotFreq: 0.018,
    rotAmp: 0.18,
    basePad: [1.08, 1.1],
  },
  drone_float: {
    posFreq: [0.005, 0.007],
    posAmp: [0.6, 0.5],
    rotFreq: 0.004,
    rotAmp: 0.06,
    basePad: [1.05, 1.07],
  },
  pov_action: {
    posFreq: [0.045, 0.062],
    posAmp: [3.5, 2.8],
    rotFreq: 0.038,
    rotAmp: 0.35,
    basePad: [1.1, 1.12],
  },
};

export const HandheldCameraRig: React.FC<HandheldCameraRigProps> = ({
  children,
  mode = 'handheld_phone',
  intensity = 1.0,
  seed = DEFAULT_SEED,
  autoPad = true,
  padRange = [1.06, 1.12],
}) => {
  const frame = useCurrentFrame();
  const rand = mulberry32(seed);
  const preset = MODE_PRESETS[mode];

  const t = frame * 0.0166667;

  const perlinX = noise2D(t * preset.posFreq[0], 0, rand) * 2 - 1;
  const perlinY = noise2D(0, t * preset.posFreq[1], rand) * 2 - 1;

  const harmX = harmonicDrift(frame, preset.posFreq[0] * 1.7, preset.posAmp[0] * 0.35, rand() * Math.PI * 2);
  const harmY = harmonicDrift(frame, preset.posFreq[1] * 1.7, preset.posAmp[1] * 0.35, rand() * Math.PI * 2);

  const driftX = (perlinX * preset.posAmp[0] + harmX) * intensity;
  const driftY = (perlinY * preset.posAmp[1] + harmY) * intensity;

  const rotDrift = (
    noise2D(t * preset.rotFreq, t * preset.rotFreq * 1.3, rand) * 2 - 1
  ) * preset.rotAmp * intensity;

  const padScale = autoPad
    ? Math.max(padRange[0], Math.min(padRange[1], preset.basePad[1] * intensity))
    : 1;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        transform: `scale(${padScale.toFixed(4)}) translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0) rotate(${rotDrift.toFixed(4)}deg)`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export default HandheldCameraRig;