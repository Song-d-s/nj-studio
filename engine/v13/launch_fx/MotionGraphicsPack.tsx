import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { DEFAULT_LAUNCH_BEAT, beatProgress } from '../beatGrid';

/* ============================================================================
 * 1. KineticOdometer: Smooth exponential rolling number counter
 * ========================================================================== */
export const KineticOdometer: React.FC<{
  fromValue: number;
  toValue: number;
  durationFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  color?: string;
  fontSize?: number;
}> = ({
  fromValue,
  toValue,
  durationFrames = 48,
  decimals = 1,
  prefix = '',
  suffix = '',
  color = '#00E676',
  fontSize = 148,
}) => {
  const frame = useCurrentFrame();
  const raw = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const eased = raw >= 1 ? 1 : 1 - Math.pow(2, -10 * raw);
  const val = fromValue + (toValue - fromValue) * eased;

  return (
    <span
      style={{
        fontFamily: 'Anton, Inter, sans-serif',
        fontWeight: 900,
        fontSize,
        color,
        letterSpacing: '-0.02em',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/* ============================================================================
 * 2. SplitTypeReveal: Headline slices apart to reveal footage behind it (0:07-0:11)
 * ========================================================================== */
export const SplitTypeReveal: React.FC<{
  headline: string;
  children: React.ReactNode;
  splitStartFrame?: number;
  accentColor?: string;
}> = ({ headline, children, splitStartFrame = 18, accentColor = '#D7FF2F' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const split = spring({
    frame: Math.max(0, frame - splitStartFrame),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });

  const gapY = interpolate(split, [0, 1], [0, 310]);
  const revealClip = interpolate(split, [0, 1], [50, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center' }}>
      {/* Revealed Footage Layer */}
      <AbsoluteFill style={{ clipPath: `inset(${revealClip}% 0 ${revealClip}% 0)` }}>
        {children}
      </AbsoluteFill>

      {/* Top Split Half of Headline */}
      <div
        style={{
          position: 'absolute',
          fontFamily: 'Inter, Montserrat, sans-serif',
          fontWeight: 900,
          fontSize: 158,
          color: '#FFFFFF',
          letterSpacing: '-0.04em',
          clipPath: 'inset(0 0 50% 0)',
          transform: `translateY(${-gapY}px)`,
          textShadow: `0 6px 28px rgba(0,0,0,0.85)`,
        }}
      >
        {headline}
      </div>

      {/* Bottom Split Half of Headline */}
      <div
        style={{
          position: 'absolute',
          fontFamily: 'Inter, Montserrat, sans-serif',
          fontWeight: 900,
          fontSize: 158,
          color: accentColor,
          letterSpacing: '-0.04em',
          clipPath: 'inset(50% 0 0 0)',
          transform: `translateY(${gapY}px)`,
          textShadow: `0 6px 28px rgba(0,0,0,0.85)`,
        }}
      >
        {headline}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. VideoWallExplosion3D: 16-Tile 3D Video/Image Grid Exploding Outward (0:01)
 * ========================================================================== */
export const VideoWallExplosion3D: React.FC<{
  mediaUrls: string[];
  accentColor?: string;
}> = ({ mediaUrls, accentColor = '#D7FF2F' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boom = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  const cols = 4;
  const rows = 4;
  const tiles = Array.from({ length: cols * rows }, (_, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const dx = (c - 1.5) * 430;
    const dy = (r - 1.5) * 260;
    const dz = ((idx % 3) - 1) * 180 + frame * 5.2;
    const src = mediaUrls.length > 0 ? mediaUrls[idx % mediaUrls.length] : '';
    return { idx, dx, dy, dz, src };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        perspective: 1100,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'relative', width: 0, height: 0, transformStyle: 'preserve-3d' }}>
        {tiles.map((t) => (
          <div
            key={t.idx}
            style={{
              position: 'absolute',
              width: 380,
              height: 224,
              marginLeft: -190,
              marginTop: -112,
              borderRadius: 16,
              overflow: 'hidden',
              border: `2px solid ${accentColor}55`,
              backgroundColor: '#121620',
              transform: `translate3d(${t.dx * boom}px, ${t.dy * boom}px, ${t.dz * boom}px) scale(${0.4 + 0.6 * boom})`,
              boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            }}
          >
            {t.src ? <Img src={t.src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 4. FloatingHUDTracker: Rotating SVG Target Reticle + Leader Callout Pin
 * ========================================================================== */
export const FloatingHUDTracker: React.FC<{
  x: number;
  y: number;
  label: string;
  accentColor?: string;
}> = ({ x, y, label, accentColor = '#00E676' }) => {
  const frame = useCurrentFrame();
  const rot = (frame * 2.6) % 360;
  const bobY = Math.sin(frame * 0.08) * 6;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + bobY,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/fx_overlays/svgs/hud_reticle_ring.svg')}
        style={{ width: 64, height: 64, transform: `rotate(${rot}deg)` }}
      />
      <div
        style={{
          padding: '8px 18px',
          borderRadius: 8,
          backgroundColor: 'rgba(9, 12, 18, 0.88)',
          border: `2px solid ${accentColor}`,
          fontFamily: 'Roboto Mono, monospace',
          fontWeight: 700,
          fontSize: 20,
          color: '#FFFFFF',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. AudioEQVisualizer: Beat-Reactive Neon Equalizer Bars (120 BPM / Custom)
 * ========================================================================== */
export const AudioEQVisualizer: React.FC<{
  bars?: number;
  bpm?: number;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
}> = ({
  bars = 14,
  bpm = 120,
  primaryColor = '#00E676',
  secondaryColor = '#D7FF2F',
  height = 42,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phase = beatProgress(frame, { ...DEFAULT_LAUNCH_BEAT, bpm, fps }, 1) * Math.PI * 2;

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height }}>
      {Array.from({ length: bars }, (_, i) => {
        const amp = 0.22 + 0.78 * Math.abs(Math.sin(phase + i * 0.58) * Math.cos(phase * 0.5 + i * 0.27));
        return (
          <div
            key={i}
            style={{
              width: 6,
              height: Math.max(6, Math.round(height * amp)),
              borderRadius: 3,
              backgroundColor: i % 2 === 0 ? primaryColor : secondaryColor,
            }}
          />
        );
      })}
    </div>
  );
};
