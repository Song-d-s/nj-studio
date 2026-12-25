import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

/**
 * 1. WhipBlurTransition: Strict 3-frame optical whip-pan blur on hard shot cuts (0px settled blur).
 */
export const WhipBlurTransition: React.FC<{
  children: React.ReactNode;
  durationFrames?: number;
  direction?: 'left' | 'right' | 'up' | 'down';
}> = ({ children, durationFrames = 4, direction = 'left' }) => {
  const frame = useCurrentFrame();
  const active = frame < durationFrames;
  const p = active ? 1 - frame / durationFrames : 0;

  const blurPx = active ? p * 12 : 0;
  const shift = p * 160;
  const tx = direction === 'left' ? -shift : direction === 'right' ? shift : 0;
  const ty = direction === 'up' ? -shift : direction === 'down' ? shift : 0;

  return (
    <AbsoluteFill
      style={{
        transform: active ? `translate3d(${tx}px, ${ty}px, 0) scale(${1 + p * 0.08})` : 'none',
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * 2. ChromaticImpactHit: RGB channel split flash on 120 BPM beat transients (strictly <= 4 frames).
 */
export const ChromaticImpactHit: React.FC<{
  triggerFrame?: number;
  accentColor?: string;
}> = ({ triggerFrame = 0, accentColor = '#00F0FF' }) => {
  const frame = useCurrentFrame();
  const lf = frame - triggerFrame;
  if (lf < 0 || lf > 4) return null;

  const op = interpolate(lf, [0, 4], [0.55, 0], { extrapolateRight: 'clamp' });
  const shift = (4 - lf) * 6;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: op }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: `inset ${shift}px 0 40px #FF2E54, inset ${-shift}px 0 40px ${accentColor}`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 3. LaserSlashWipe: Diagonal neon blade sweeping cleanly across the frame on beat cuts.
 */
export const LaserSlashWipe: React.FC<{
  triggerFrame?: number;
  durationFrames?: number;
  color?: string;
}> = ({ triggerFrame = 0, durationFrames = 7, color = '#D7FF2F' }) => {
  const frame = useCurrentFrame();
  const lf = frame - triggerFrame;
  if (lf < 0 || lf > durationFrames) return null;

  const p = lf / durationFrames;
  const x = interpolate(p, [0, 1], [-35, 135]);
  const op = interpolate(p, [0, 0.2, 1], [0.95, 0.9, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', opacity: op }}>
      <div
        style={{
          position: 'absolute',
          top: '-25%',
          left: `${x}%`,
          width: 110,
          height: '150%',
          transform: 'rotate(22deg)',
          background: `linear-gradient(90deg, transparent 0%, ${color} 42%, #FFFFFF 50%, ${color} 58%, transparent 100%)`,
          filter: `drop-shadow(0 0 28px ${color})`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 4. IrisZoomMask: Circular iris reveal/dive transition (replicates 0:19 eye iris zoom).
 */
export const IrisZoomMask: React.FC<{
  children: React.ReactNode;
  durationFrames?: number;
  reverse?: boolean;
}> = ({ children, durationFrames = 14, reverse = false }) => {
  const frame = useCurrentFrame();
  const raw = interpolate(frame, [0, durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p = reverse ? 1 - raw : raw;
  const radiusPct = Math.pow(p, 2.2) * 115;

  return (
    <AbsoluteFill
      style={{
        clipPath: radiusPct >= 114 ? 'none' : `circle(${radiusPct}% at 50% 50%)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * 5. StrobeBeatFlash: Crisp 2-frame B&W impact strobe (compliant with CreatorStylePresets).
 */
export const StrobeBeatFlash: React.FC<{
  triggerFrame?: number;
  opacity?: number;
}> = ({ triggerFrame = 0, opacity = 0.72 }) => {
  const frame = useCurrentFrame();
  const lf = frame - triggerFrame;
  if (lf < 0 || lf > 2) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundColor: '#FFFFFF',
        opacity: lf === 0 ? opacity : opacity * 0.4,
      }}
    />
  );
};
