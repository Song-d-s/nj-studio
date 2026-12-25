import React from 'react';
import { OffthreadVideo, useCurrentFrame, staticFile, AbsoluteFill } from 'remotion';

export interface SpeedKeyframe {
  frame: number;
  speed: number;
  easing?: 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear' | 'exponential-out' | 'whip-in-out';
}

export interface SpeedRampClipProps {
  src: string;
  keyframes: SpeedKeyframe[];
  startFrame?: number;
  endFrame?: number;
  loop?: boolean;
  velocityBlurEnabled?: boolean;
  maxVelocityBlurPx?: number;
  rgbSplitEnabled?: boolean;
  maxRgbSplitPx?: number;
  style?: React.CSSProperties;
}

const EXPONENTIAL_OUT = (t: number): number =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

const WHIP_IN_OUT = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

type EasingFn = (t: number) => number;

const EASING_FNS: Record<string, EasingFn> = {
  'ease-in': (t) => t * t,
  'ease-out': (t) => 1 - (1 - t) * (1 - t),
  'ease-in-out': (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  'linear': (t) => t,
  'exponential-out': EXPONENTIAL_OUT,
  'whip-in-out': WHIP_IN_OUT,
};

function getEasedSpeed(
  keyframes: SpeedKeyframe[],
  frame: number,
  duration: number
): number {
  if (keyframes.length === 0) return 1;
  if (keyframes.length === 1) return keyframes[0].speed;

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  if (frame <= sorted[0].frame) return sorted[0].speed;
  if (frame >= sorted[sorted.length - 1].frame) {
    return sorted[sorted.length - 1].speed;
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const k0 = sorted[i];
    const k1 = sorted[i + 1];
    if (frame >= k0.frame && frame <= k1.frame) {
      const rawT = (frame - k0.frame) / Math.max(1, k1.frame - k0.frame);
      const easing = k0.easing ?? 'exponential-out';
      const easedT = EASING_FNS[easing](Math.max(0, Math.min(1, rawT)));
      return k0.speed + (k1.speed - k0.speed) * easedT;
    }
  }

  return sorted[sorted.length - 1].speed;
}

export const SpeedRampClip: React.FC<SpeedRampClipProps> = ({
  src,
  keyframes,
  startFrame = 0,
  endFrame,
  loop = false,
  velocityBlurEnabled = true,
  maxVelocityBlurPx = 6,
  rgbSplitEnabled = true,
  maxRgbSplitPx = 2,
  style,
}) => {
  const frame = useCurrentFrame();
  const relativeFrame = frame - startFrame;

  if (relativeFrame < 0) {
    return (
      <AbsoluteFill
        style={{
          ...style,
          backgroundColor: '#000',
          overflow: 'hidden',
        }}
      />
    );
  }

  const sortedKeyframes = [...keyframes].sort((a, b) => a.frame - b.frame);
  const totalDuration = endFrame ?? sortedKeyframes[sortedKeyframes.length - 1].frame;

  const displayFrame = loop
    ? (relativeFrame % totalDuration)
    : Math.min(relativeFrame, totalDuration);

  const currentSpeed = getEasedSpeed(sortedKeyframes, displayFrame, totalDuration);

  const prevSpeed = getEasedSpeed(
    sortedKeyframes,
    Math.max(0, displayFrame - 1),
    totalDuration
  );

  const speedDelta = Math.abs(currentSpeed - prevSpeed);
  const velocityBlurPx = velocityBlurEnabled
    ? Math.min(maxVelocityBlurPx, speedDelta * maxVelocityBlurPx * 1.5)
    : 0;

  const rgbSplitPx = rgbSplitEnabled && velocityBlurPx > 0.5
    ? Math.min(maxRgbSplitPx, velocityBlurPx * 0.3)
    : 0;

  const resolvedSrc = src.startsWith('http') ? src : staticFile(src);

  const baseStyle: React.CSSProperties = {
    ...style,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    overflow: 'hidden',
    filter:
      velocityBlurPx > 0.15
        ? `blur(${Math.min(8, velocityBlurPx).toFixed(2)}px)`
        : undefined,
    transform:
      rgbSplitPx > 0
        ? `translateZ(0)`
        : undefined,
  };

  const rgbSplitStyle: React.CSSProperties = rgbSplitPx > 0
    ? {
        position: 'absolute',
        inset: 0,
        backgroundImage: `url(${resolvedSrc})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        mixBlendMode: 'screen',
        opacity: 0.15,
        filter: `blur(${velocityBlurPx.toFixed(2)}px)`,
        transform: `translateX(${rgbSplitPx.toFixed(1)}px)`,
        pointerEvents: 'none',
      }
    : {};

  const rgbSplitStyle2: React.CSSProperties = rgbSplitPx > 0
    ? {
        position: 'absolute',
        inset: 0,
        backgroundImage: `url(${resolvedSrc})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        mixBlendMode: 'screen',
        opacity: 0.1,
        filter: `blur(${velocityBlurPx.toFixed(2)}px)`,
        transform: `translateX(${-rgbSplitPx.toFixed(1)}px)`,
        pointerEvents: 'none',
      }
    : {};

  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
      <OffthreadVideo
        src={resolvedSrc}
        playbackRate={currentSpeed}
        style={baseStyle}
      />
      {rgbSplitPx > 0 && (
        <>
          <div style={rgbSplitStyle} />
          <div style={rgbSplitStyle2} />
        </>
      )}
    </AbsoluteFill>
  );
};

export default SpeedRampClip;