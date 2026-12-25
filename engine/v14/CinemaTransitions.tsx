import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { easeOutExpo } from './curves';

/**
 * 1. ZoomThroughPortal: Smooth velocity zoom-through cut (strictly <= 4 frames blur, 0px settled).
 */
export const ZoomThroughPortal: React.FC<{
  children: React.ReactNode;
  durationFrames?: number;
}> = ({ children, durationFrames = 10 }) => {
  const frame = useCurrentFrame();
  const p = easeOutExpo(frame / Math.max(1, durationFrames));
  const scale = interpolate(p, [0, 1], [1.42, 1.0]);
  const blurPx = frame < 4 ? (4 - frame) * 2.5 : 0;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * 2. MorphMaskWipe: Clean diagonal / horizontal / circle wipe with neon leading-edge glow.
 */
export const MorphMaskWipe: React.FC<{
  children: React.ReactNode;
  mode?: 'diagonal' | 'horizontal' | 'circle';
  durationFrames?: number;
  edgeColor?: string;
}> = ({ children, mode = 'diagonal', durationFrames = 12, edgeColor = '#00E676' }) => {
  const frame = useCurrentFrame();
  const p = easeOutExpo(frame / Math.max(1, durationFrames));
  const pct = p * 100;

  let clipPath = 'none';
  if (p < 0.995) {
    if (mode === 'horizontal') {
      clipPath = `inset(0 ${100 - pct}% 0 0)`;
    } else if (mode === 'circle') {
      clipPath = `circle(${pct * 1.15}% at 50% 50%)`;
    } else {
      const lead = pct * 1.25;
      clipPath = `polygon(0 0, ${lead}% 0, ${Math.max(0, lead - 22)}% 100%, 0 100%)`;
    }
  }

  return (
    <AbsoluteFill style={{ clipPath }}>
      {children}
      {p < 0.96 && mode !== 'circle' ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${pct}%`,
            width: 8,
            backgroundColor: edgeColor,
            boxShadow: `0 0 28px ${edgeColor}`,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * 3. SplitShutterCut: Dual-curtain mechanical camera shutter snap reveal.
 */
export const SplitShutterCut: React.FC<{
  children: React.ReactNode;
  durationFrames?: number;
}> = ({ children, durationFrames = 9 }) => {
  const frame = useCurrentFrame();
  const p = easeOutExpo(frame / Math.max(1, durationFrames));
  const gap = (1 - p) * 50;

  return (
    <AbsoluteFill
      style={{
        clipPath: p >= 0.99 ? 'none' : `inset(${gap}% 0 ${gap}% 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * 4. ParallaxSlideCut: Foreground glides faster than background on directional entry.
 */
export const ParallaxSlideCut: React.FC<{
  background: React.ReactNode;
  foreground: React.ReactNode;
  direction?: 'left' | 'right';
  durationFrames?: number;
}> = ({ background, foreground, direction = 'left', durationFrames = 14 }) => {
  const frame = useCurrentFrame();
  const p = easeOutExpo(frame / Math.max(1, durationFrames));
  const sign = direction === 'left' ? -1 : 1;
  const bgX = (1 - p) * 90 * sign;
  const fgX = (1 - p) * 210 * sign;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate3d(${bgX}px, 0, 0) scale(1.06)` }}>
        {background}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate3d(${fgX}px, 0, 0)` }}>
        {foreground}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
