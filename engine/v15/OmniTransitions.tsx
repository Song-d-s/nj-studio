import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface Whip3DCardFlipProps {
  front: React.ReactNode;
  back: React.ReactNode;
  flipStartFrame: number;
  flipDurationFrames?: number;
  axis?: 'Y' | 'X';
  perspectivePx?: number;
}

/**
 * 3D perspective card flip transition with zero settled motion blur.
 */
export const Whip3DCardFlip: React.FC<Whip3DCardFlipProps> = ({
  front,
  back,
  flipStartFrame,
  flipDurationFrames = 14,
  axis = 'Y',
  perspectivePx = 1400,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [flipStartFrame, flipStartFrame + flipDurationFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Smooth cubic ease in-out
  const eased =
    progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

  const angle = eased * 180;
  const showBack = angle >= 90;
  const scaleMid = 1 - Math.sin(eased * Math.PI) * 0.14;

  return (
    <AbsoluteFill style={{ perspective: perspectivePx, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scaleMid}) rotate${axis}(${showBack ? angle - 180 : angle}deg)`,
          backfaceVisibility: 'hidden',
        }}
      >
        {showBack ? back : front}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export interface GlitchSliceCutProps {
  children: React.ReactNode;
  triggerFrame: number;
  /** Strictly <= 4 frames to honor hard-cut transient discipline. */
  durationFrames?: number;
  accentColor?: string;
}

/**
 * Tight 3 to 4 frame RGB/slice glitch transient strictly on hard cuts (0px settled blur).
 */
export const GlitchSliceCut: React.FC<GlitchSliceCutProps> = ({
  children,
  triggerFrame,
  durationFrames = 4,
  accentColor = '#38bdf8',
}) => {
  const frame = useCurrentFrame();
  const safeDur = Math.min(4, Math.max(1, durationFrames));
  const local = frame - triggerFrame;
  const isActive = local >= 0 && local < safeDur;

  if (!isActive) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const offset = (local % 2 === 0 ? 1 : -1) * (18 - local * 3);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: 'inset(18% 0 58% 0)',
          transform: `translateX(${offset}px)`,
          opacity: 0.85,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: 'inset(62% 0 14% 0)',
          transform: `translateX(${-offset * 1.2}px)`,
          opacity: 0.85,
        }}
      >
        {children}
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${25 + local * 18}%`,
          height: 6,
          backgroundColor: accentColor,
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

export interface MatchCutZoomMorphProps {
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  cutFrame: number;
  transitionFrames?: number;
  direction?: 'in' | 'out';
}

/**
 * Seamless speed-ramped match-cut zoom morph between two shots.
 */
export const MatchCutZoomMorph: React.FC<MatchCutZoomMorphProps> = ({
  outgoing,
  incoming,
  cutFrame,
  transitionFrames = 12,
  direction = 'in',
}) => {
  const frame = useCurrentFrame();
  const half = Math.max(2, Math.floor(transitionFrames / 2));

  const isOutgoing = frame < cutFrame;

  if (isOutgoing) {
    const outProgress = interpolate(
      frame,
      [cutFrame - half, cutFrame],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const scale =
      direction === 'in'
        ? interpolate(outProgress, [0, 1], [1, 1.38])
        : interpolate(outProgress, [0, 1], [1, 0.74]);
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <AbsoluteFill style={{ transform: `scale(${scale})` }}>{outgoing}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const inProgress = interpolate(
    frame,
    [cutFrame, cutFrame + half],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const scale =
    direction === 'in'
      ? interpolate(inProgress, [0, 1], [0.76, 1])
      : interpolate(inProgress, [0, 1], [1.34, 1]);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>{incoming}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export interface FilmBurnFlashProps {
  triggerFrame: number;
  durationFrames?: number;
  warmColor?: string;
}

/**
 * Brief warm organic film-burn flash overlay across an editorial cut.
 */
export const FilmBurnFlash: React.FC<FilmBurnFlashProps> = ({
  triggerFrame,
  durationFrames = 8,
  warmColor = '#fb923c',
}) => {
  const frame = useCurrentFrame();
  const local = frame - triggerFrame;
  if (local < 0 || local > durationFrames) {
    return null;
  }

  const opacity = interpolate(
    local,
    [0, durationFrames * 0.35, durationFrames],
    [0, 0.78, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity,
        background: `radial-gradient(circle at 70% 35%, #fef08a 0%, ${warmColor} 42%, transparent 78%)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};

export interface KineticTypeStackProps {
  lines: string[];
  accentIndex?: number;
  accentColor?: string;
  staggerFrames?: number;
  startFrame?: number;
}

/**
 * Staggered kinetic typography stack with snappy spring slams.
 */
export const KineticTypeStack: React.FC<KineticTypeStackProps> = ({
  lines,
  accentIndex = 1,
  accentColor = '#38bdf8',
  staggerFrames = 5,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '0 56px' : '0 120px',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        {lines.map((line, idx) => {
          const lineLocal = Math.max(0, frame - (startFrame + idx * staggerFrames));
          const pop = spring({
            frame: lineLocal,
            fps,
            config: { damping: 15, stiffness: 220, mass: 0.7 },
          });
          const y = interpolate(pop, [0, 1], [48, 0]);
          const isAccent = idx === accentIndex;

          return (
            <div
              key={`${line}-${idx}`}
              style={{
                fontSize: isVertical ? 76 : 86,
                fontWeight: 900,
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                color: isAccent ? accentColor : '#f8fafc',
                transform: `translateY(${y}px) scale(${0.92 + pop * 0.08})`,
                opacity: interpolate(lineLocal, [0, 4], [0, 1], { extrapolateRight: 'clamp' }),
                textShadow: '0 10px 30px rgba(0, 0, 0, 0.55)',
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
