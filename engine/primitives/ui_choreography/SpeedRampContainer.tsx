import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export interface SpeedRampContainerProps {
  /** Frame at which fast scroll starts */
  startFrame: number;
  /** Duration of rapid 4x-8x scroll in frames (default 8 frames) */
  fastScrollFrames?: number;
  /** Duration of deceleration ramp into 0.5x slow-mo lock (default 18 frames) */
  settleFrames?: number;
  /** Distance scrolled during rapid phase in pixels (default -120px) */
  scrollDistance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * SpeedRampContainer:
 * Runs filler UI scrolling at 4×–8× with vertical motion blur (blur(4px)),
 * then ramps smoothly down to 0.5× slow-mo lock-in on the key figure.
 */
export const SpeedRampContainer: React.FC<SpeedRampContainerProps> = ({
  startFrame,
  fastScrollFrames = 8,
  settleFrames = 18,
  scrollDistance = -120,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - startFrame;

  let translateY = 0;
  let blurPx = 0;

  if (rel >= 0 && rel < fastScrollFrames) {
    // Phase 1: Fast scroll with 4px motion blur
    const p1 = rel / fastScrollFrames;
    translateY = interpolate(p1, [0, 1], [0, scrollDistance]);
    blurPx = interpolate(p1, [0, 0.4, 1], [0, 4, 3]);
  } else if (rel >= fastScrollFrames && rel < fastScrollFrames + settleFrames) {
    // Phase 2: Deceleration ramp to lock-in
    const p2 = (rel - fastScrollFrames) / settleFrames;
    const eased = 1 - Math.pow(1 - p2, 3);
    translateY = interpolate(eased, [0, 1], [scrollDistance, 0]);
    blurPx = interpolate(eased, [0, 0.7, 1], [3, 0.5, 0]);
  }

  return (
    <div
      style={{
        transform: `translateY(${translateY}px)`,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
        willChange: 'transform, filter',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

