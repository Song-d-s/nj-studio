import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type AmbiencePreset = 'dustMotes' | 'rainStreaks' | 'emberSparks' | 'cyberScanlines';

export interface CinemaAmbienceLayerProps {
  preset: AmbiencePreset;
  intensity?: number;
  tintColor?: string;
  /** Strictly clamped to <= 0.08 to obey NJ Studio Clean-Frame Policy. */
  vignetteOpacity?: number;
}

const PARTICLE_SEEDS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: ((i * 73 + 19) % 100),
  y: ((i * 41 + 11) % 100),
  size: 2 + (i % 5) * 1.4,
  speed: 0.4 + (i % 7) * 0.18,
  phase: (i * 1.37) % (Math.PI * 2),
}));

/**
 * Deterministic ambient atmosphere layer (dust motes, rain streaks, ember sparks,
 * or cyber scanlines) strictly obeying NJ Studio vignette <= 0.08 and zero sine-wave ban.
 */
export const CinemaAmbienceLayer: React.FC<CinemaAmbienceLayerProps> = ({
  preset,
  intensity = 0.65,
  tintColor,
  vignetteOpacity = 0.06,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const safeVignette = Math.min(0.08, Math.max(0, vignetteOpacity));
  const clampedIntensity = Math.min(1, Math.max(0, intensity));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {preset === 'dustMotes' ? (
        <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          {PARTICLE_SEEDS.map((p) => {
            const cx = (p.x * 10 + t * 18 * p.speed + Math.cos(t + p.phase) * 16 + 1000) % 1000;
            const cy = (p.y * 10 - t * 14 * p.speed + 1000) % 1000;
            const alpha = (0.22 + 0.35 * Math.abs(Math.sin(t * 1.3 + p.phase))) * clampedIntensity;
            return (
              <circle
                key={p.id}
                cx={cx}
                cy={cy}
                r={p.size}
                fill={tintColor ?? '#e2e8f0'}
                opacity={alpha}
              />
            );
          })}
        </svg>
      ) : null}

      {preset === 'rainStreaks' ? (
        <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          {PARTICLE_SEEDS.map((p) => {
            const x1 = (p.x * 10 - t * 120 * p.speed + 1000) % 1000;
            const y1 = (p.y * 10 + t * 620 * p.speed) % 1000;
            const len = 36 + p.size * 8;
            return (
              <line
                key={p.id}
                x1={x1}
                y1={y1}
                x2={x1 - 10}
                y2={y1 + len}
                stroke={tintColor ?? '#93c5fd'}
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.32 * clampedIntensity}
              />
            );
          })}
        </svg>
      ) : null}

      {preset === 'emberSparks' ? (
        <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          {PARTICLE_SEEDS.map((p) => {
            const cx = (p.x * 10 + Math.sin(t * 2.1 + p.phase) * 28 + 1000) % 1000;
            const cy = (1000 - ((p.y * 10 + t * 95 * p.speed) % 1000));
            const alpha = (0.35 + 0.5 * Math.abs(Math.cos(t * 3 + p.phase))) * clampedIntensity;
            return (
              <circle
                key={p.id}
                cx={cx}
                cy={cy}
                r={p.size * 0.9}
                fill={tintColor ?? '#fb923c'}
                opacity={alpha}
              />
            );
          })}
        </svg>
      ) : null}

      {preset === 'cyberScanlines' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `repeating-linear-gradient(
              0deg,
              rgba(56, 189, 248, ${0.06 * clampedIntensity}) 0px,
              rgba(56, 189, 248, ${0.06 * clampedIntensity}) 1px,
              transparent 1px,
              transparent 4px
            )`,
          }}
        />
      ) : null}

      {safeVignette > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at center, transparent 58%, rgba(0, 0, 0, ${safeVignette}) 100%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export interface FacelessKineticHookProps {
  kicker?: string;
  headline: string;
  highlightWord?: string;
  accentColor?: string;
  enterFrame?: number;
}

/**
 * High-retention 0 to 3s faceless hook banner respecting 9:16 safe-zone y: 122..1248.
 */
export const FacelessKineticHook: React.FC<FacelessKineticHookProps> = ({
  kicker,
  headline,
  highlightWord,
  accentColor = '#facc15',
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();
  const isVertical = height > width;
  const local = Math.max(0, frame - enterFrame);

  const pop = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.75 },
  });

  const translateY = interpolate(pop, [0, 1], [42, 0]);
  const words = headline.split(' ');

  return (
    <div
      style={{
        position: 'absolute',
        left: isVertical ? 56 : 120,
        right: isVertical ? 56 : 120,
        top: isVertical ? 260 : 180,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: `translateY(${translateY}px) scale(${0.92 + pop * 0.08})`,
        opacity: interpolate(local, [0, 6], [0, 1], { extrapolateRight: 'clamp' }),
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {kicker ? (
        <div
          style={{
            marginBottom: 16,
            padding: '6px 16px',
            borderRadius: 6,
            backgroundColor: accentColor,
            color: '#020617',
            fontSize: isVertical ? 24 : 22,
            fontWeight: 900,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          {kicker}
        </div>
      ) : null}

      <div
        style={{
          fontSize: isVertical ? 68 : 74,
          fontWeight: 900,
          lineHeight: 1.08,
          color: '#ffffff',
          textShadow: '0 8px 28px rgba(0, 0, 0, 0.75)',
        }}
      >
        {words.map((word, idx) => {
          const isHighlight =
            highlightWord !== undefined &&
            word.toLowerCase().replace(/[^a-z0-9]/g, '') ===
              highlightWord.toLowerCase().replace(/[^a-z0-9]/g, '');
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                color: isHighlight ? accentColor : '#ffffff',
                marginRight: 14,
                display: 'inline-block',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export interface DocumentHighlightScannerProps {
  sourceTitle: string;
  dateLabel?: string;
  bodyBefore: string;
  highlightedQuote: string;
  bodyAfter: string;
  highlightStartFrame?: number;
  highlightDurationFrames?: number;
  highlightColor?: string;
}

/**
 * Vox / Johnny Harris style documentary newspaper or PDF excerpt with animated
 * marker sweep and subtle camera drift on dark dossier paper.
 */
export const DocumentHighlightScanner: React.FC<DocumentHighlightScannerProps> = ({
  sourceTitle,
  dateLabel,
  bodyBefore,
  highlightedQuote,
  bodyAfter,
  highlightStartFrame = 12,
  highlightDurationFrames = 26,
  highlightColor = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const sweepPct = interpolate(
    frame,
    [highlightStartFrame, highlightStartFrame + highlightDurationFrames],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const driftScale = interpolate(frame, [0, 180], [1.0, 1.055], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#09090b',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('assets/v15_assets/dossier_paper_dark.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.72,
        }}
      />

      <div
        style={{
          width: isVertical ? '88%' : '72%',
          padding: isVertical ? '44px 40px' : '56px 64px',
          borderRadius: 14,
          backgroundColor: 'rgba(248, 250, 252, 0.96)',
          color: '#0f172a',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
          transform: `scale(${driftScale})`,
          fontFamily: 'Georgia, Cambria, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '2px solid #0f172a',
            paddingBottom: 14,
            marginBottom: 24,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {sourceTitle}
          </span>
          {dateLabel ? (
            <span style={{ fontSize: 18, fontWeight: 600, color: '#475569' }}>{dateLabel}</span>
          ) : null}
        </div>

        <p
          style={{
            fontSize: isVertical ? 32 : 34,
            lineHeight: 1.5,
            margin: 0,
            color: '#334155',
          }}
        >
          {bodyBefore}{' '}
          <span
            style={{
              position: 'relative',
              color: '#020617',
              fontWeight: 700,
              padding: '2px 6px',
              backgroundImage: `linear-gradient(90deg, ${highlightColor} ${sweepPct}%, transparent ${sweepPct}%)`,
            }}
          >
            {highlightedQuote}
          </span>{' '}
          {bodyAfter}
        </p>
      </div>
    </AbsoluteFill>
  );
};

export interface RedactedDeclassifyRevealProps {
  classificationHeader?: string;
  lines: Array<{
    prefix: string;
    secret: string;
    suffix?: string;
    revealFrame: number;
  }>;
  accentColor?: string;
}

/**
 * Investigative dossier redacted bars that peel back on exact frames to reveal key facts.
 */
export const RedactedDeclassifyReveal: React.FC<RedactedDeclassifyRevealProps> = ({
  classificationHeader = 'CASE FILE // DECLASSIFIED EXTRACT',
  lines,
  accentColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#09090b',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      }}
    >
      <Img
        src={staticFile('assets/v15_assets/dossier_paper_dark.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.65,
        }}
      />

      <div
        style={{
          width: isVertical ? '88%' : '76%',
          padding: isVertical ? '38px 34px' : '48px 56px',
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${accentColor}`,
          borderRadius: 12,
          color: '#e2e8f0',
          boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
        }}
      >
        <div
          style={{
            color: accentColor,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.14em',
            marginBottom: 26,
          }}
        >
          {classificationHeader}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {lines.map((line, index) => {
            const coverWidthPct = interpolate(
              frame,
              [line.revealFrame, line.revealFrame + 14],
              [100, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            return (
              <div
                key={index}
                style={{
                  fontSize: isVertical ? 28 : 30,
                  lineHeight: 1.4,
                }}
              >
                <span>{line.prefix} </span>
                <span
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    padding: '0 8px',
                    color: '#fef08a',
                    fontWeight: 800,
                  }}
                >
                  {line.secret}
                  <span
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      bottom: 0,
                      width: `${coverWidthPct}%`,
                      backgroundColor: '#020617',
                      borderLeft: coverWidthPct > 2 ? `3px solid ${accentColor}` : 'none',
                    }}
                  />
                </span>
                {line.suffix ? <span> {line.suffix}</span> : null}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
