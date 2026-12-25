import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { DIRECTOR_EASING } from '../../director/visual_tokens';

// 1. MatchCutHeadlineFlash
export interface MatchCutHeadlineFlashProps {
  keyword: string;
  cards?: Array<{ tag: string; headline: string; accent?: string }>;
  framesPerCard?: number;
  highlightColor?: string;
}

export const MatchCutHeadlineFlash: React.FC<MatchCutHeadlineFlashProps> = ({
  keyword,
  cards = [
    { tag: 'PRESS', headline: 'AI models rewrite deployment pipelines overnight', accent: '#FFD43B' },
    { tag: 'COURT', headline: 'Filing reveals internal benchmark discrepancy', accent: '#FF3B30' },
    { tag: 'CODE', headline: 'commit 9a4f21c: bypass fallback latency check', accent: '#00E5FF' },
    { tag: 'SOCIAL', headline: 'Why 80% of demos fail in production traffic', accent: '#FF2A85' },
    { tag: 'PAPER', headline: 'Section 4.2: Latency under concurrent requests', accent: '#A855F7' },
    { tag: 'REPORT', headline: 'Enterprise teams audit token spend per user', accent: '#22C55E' },
  ],
  framesPerCard = 4,
  highlightColor = '#FFD43B',
}) => {
  const frame = useCurrentFrame();
  const cardIdx = Math.floor(frame / Math.max(2, framesPerCard)) % cards.length;
  const active = cards[cardIdx];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#06080E',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Rapid-fire backdrop cards */}
      <div
        style={{
          width: '82%',
          maxWidth: 920,
          padding: 44,
          borderRadius: 20,
          background: '#111522',
          border: `2px solid ${active.accent ?? '#334155'}`,
          opacity: 0.34,
          transform: `rotate(${(cardIdx % 2 === 0 ? -1 : 1) * 3.5}deg) scale(1.06)`,
        }}
      >
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.12em',
            color: active.accent ?? '#94A3B8',
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          {active.tag}
        </div>
        <div style={{ fontSize: 42, fontWeight: 800, color: '#E2E8F0', marginTop: 14, lineHeight: 1.2 }}>
          {active.headline}
        </div>
      </div>

      {/* Dead-center locked keyword */}
      <div
        style={{
          position: 'absolute',
          padding: '18px 42px',
          borderRadius: 16,
          background: highlightColor,
          color: '#06080E',
          fontSize: 78,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          boxShadow: '0 24px 80px rgba(0,0,0,0.75)',
        }}
      >
        {keyword}
      </div>
    </AbsoluteFill>
  );
};

// 2. ElasticPushTypography
export interface ElasticPushTypographyProps {
  words: string[];
  framesPerWord?: number;
  exitStartFrame?: number;
  highlightColor?: string;
}

export const ElasticPushTypography: React.FC<ElasticPushTypographyProps> = ({
  words,
  framesPerWord = 10,
  exitStartFrame = 75,
  highlightColor = '#FFD43B',
}) => {
  const frame = useCurrentFrame();
  const visibleCount = Math.min(words.length, Math.floor(frame / Math.max(1, framesPerWord)) + 1);
  const activeIdx = Math.min(words.length - 1, visibleCount - 1);

  const exiting = frame >= exitStartFrame;
  const exitT = exiting ? DIRECTOR_EASING.exponentialOut(Math.min(1, (frame - exitStartFrame) / 14)) : 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 80px',
        fontFamily: 'Montserrat, Inter, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          transform: exiting
            ? `rotate(${(-15 * exitT).toFixed(2)}deg) scale(${(1 - 0.85 * exitT).toFixed(3)})`
            : 'none',
          opacity: exiting ? Math.max(0, 1 - exitT) : 1,
        }}
      >
        {words.slice(0, visibleCount).map((word, idx) => {
          const age = frame - idx * framesPerWord;
          const popT = Math.max(0, Math.min(1, age / 10));
          const overshoot = popT < 1 ? 1 + Math.sin(popT * Math.PI) * 0.16 : 1;
          const isCurrent = idx === activeIdx;
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                fontSize: 64,
                fontWeight: 900,
                padding: isCurrent ? '8px 20px' : '8px 6px',
                borderRadius: 14,
                background: isCurrent ? highlightColor : 'transparent',
                color: isCurrent ? '#07080D' : '#FFFFFF',
                transform: `scale(${overshoot.toFixed(3)})`,
                textShadow: isCurrent ? 'none' : '0 8px 28px rgba(0,0,0,0.65)',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 3. BentoGridExpandShowcase
export interface BentoTile {
  title: string;
  metric: string;
  detail: string;
  icon?: string;
}

export interface BentoGridExpandShowcaseProps {
  tiles?: BentoTile[];
  targetIndex?: number;
  clickFrame?: number;
}

export const BentoGridExpandShowcase: React.FC<BentoGridExpandShowcaseProps> = ({
  tiles = [
    { title: 'Latency', metric: '18ms', detail: 'Edge-cached response' },
    { title: 'Cost Saved', metric: '64%', detail: 'Smart model routing' },
    { title: 'Uptime', metric: '99.98%', detail: 'Multi-provider failover' },
    { title: 'Throughput', metric: '4.2k/s', detail: 'Zero-queue batching' },
  ],
  targetIndex = 1,
  clickFrame = 36,
}) => {
  const frame = useCurrentFrame();
  const expandT =
    frame >= clickFrame
      ? DIRECTOR_EASING.exponentialOut(Math.min(1, (frame - clickFrame) / 24))
      : 0;
  const cursorT = DIRECTOR_EASING.exponentialOut(Math.min(1, frame / Math.max(1, clickFrame - 6)));
  const cursorX = interpolate(cursorT, [0, 1], [240, targetIndex % 2 === 0 ? 360 : 760]);
  const cursorY = interpolate(cursorT, [0, 1], [680, targetIndex < 2 ? 320 : 540]);

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(145deg, #060913, #0F172A)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 64,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          width: '100%',
          maxWidth: 1080,
          position: 'relative',
        }}
      >
        {tiles.map((tile, idx) => {
          const isTarget = idx === targetIndex;
          const scale = isTarget ? 1 + expandT * 0.48 : 1 - expandT * 0.14;
          const opacity = isTarget ? 1 : Math.max(0.15, 1 - expandT * 0.85);
          return (
            <div
              key={tile.title}
              style={{
                padding: 34,
                borderRadius: 26,
                background: isTarget && frame >= clickFrame
                  ? 'rgba(10, 132, 255, 0.25)'
                  : 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(24px)',
                border: isTarget
                  ? '1px solid rgba(100, 210, 255, 0.55)'
                  : '1px solid rgba(255, 255, 255, 0.16)',
                color: '#FFFFFF',
                transform: `scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: isTarget ? 10 : 1,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 600, color: '#94A3B8' }}>{tile.title}</div>
              <div style={{ fontSize: 56, fontWeight: 800, marginTop: 8 }}>{tile.metric}</div>
              <div style={{ fontSize: 18, color: '#CBD5E1', marginTop: 6 }}>{tile.detail}</div>
            </div>
          );
        })}
      </div>

      {/* Animated macOS pointer cursor */}
      <div
        style={{
          position: 'absolute',
          left: cursorX,
          top: cursorY,
          width: 24,
          height: 24,
          borderRadius: '4px 16px 16px 16px',
          background: '#FFFFFF',
          border: '2px solid #06080E',
          boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
          opacity: Math.max(0, 1 - expandT * 2),
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// 4. TactileStopMotionWrapper
export interface TactileStopMotionWrapperProps {
  children: React.ReactNode;
  targetFps?: number;
  jitterDeg?: number;
}

export const TactileStopMotionWrapper: React.FC<TactileStopMotionWrapperProps> = ({
  children,
  targetFps = 12,
  jitterDeg = 0.8,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.max(1, Math.round(fps / targetFps));
  const quantized = Math.floor(rawFrame / step);
  const angle = Math.sin(quantized * 1.9) * jitterDeg;
  const shiftY = Math.cos(quantized * 2.3) * 2.5;

  return (
    <div
      style={{
        transform: `rotate(${angle.toFixed(2)}deg) translateY(${shiftY.toFixed(1)}px)`,
        display: 'inline-block',
      }}
    >
      {children}
    </div>
  );
};

// 5. IrisRingTunnelTransition
export interface IrisRingTunnelTransitionProps {
  ringCount?: number;
  accentColor?: string;
  secondaryColor?: string;
  durationInFrames?: number;
}

export const IrisRingTunnelTransition: React.FC<IrisRingTunnelTransitionProps> = ({
  ringCount = 5,
  accentColor = '#00F0FF',
  secondaryColor = '#FF2A85',
  durationInFrames = 36,
}) => {
  const frame = useCurrentFrame();
  const t = DIRECTOR_EASING.exponentialOut(Math.max(0, Math.min(1, frame / durationInFrames)));

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: ringCount }).map((_, idx) => {
        const delay = idx * 0.08;
        const localT = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
        const size = 120 + localT * 2100;
        const color = idx % 2 === 0 ? accentColor : secondaryColor;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: '50%',
              border: `${Math.max(2, 14 - idx * 2)}px solid ${color}`,
              opacity: Math.max(0, 1 - localT * 0.9),
              boxShadow: `0 0 36px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// 6. BWToColorFlood
export interface BWToColorFloodProps {
  children: React.ReactNode;
  dropFrame?: number;
  floodDurationFrames?: number;
}

export const BWToColorFlood: React.FC<BWToColorFloodProps> = ({
  children,
  dropFrame = 24,
  floodDurationFrames = 22,
}) => {
  const frame = useCurrentFrame();
  const floodT =
    frame >= dropFrame
      ? DIRECTOR_EASING.exponentialOut(Math.min(1, (frame - dropFrame) / floodDurationFrames))
      : 0;
  const radiusPct = floodT * 145;

  return (
    <AbsoluteFill>
      {/* Desaturated before-state */}
      <AbsoluteFill style={{ filter: 'grayscale(100%) contrast(1.08)' }}>{children}</AbsoluteFill>
      {/* Full-color radial flood wipe */}
      {floodT > 0 && (
        <AbsoluteFill
          style={{
            clipPath: `circle(${radiusPct.toFixed(1)}% at 50% 50%)`,
          }}
        >
          {children}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// 7. Concrete3DShadowSlide
export interface Concrete3DShadowSlideProps {
  title: string;
  subtitle?: string;
  badge?: string;
  panDurationFrames?: number;
}

export const Concrete3DShadowSlide: React.FC<Concrete3DShadowSlideProps> = ({
  title,
  subtitle = '3D Spatial Motion',
  badge = '2026 REEL',
  panDurationFrames = 24,
}) => {
  const frame = useCurrentFrame();
  const t = DIRECTOR_EASING.exponentialOut(Math.min(1, frame / panDurationFrames));
  const prevT = DIRECTOR_EASING.exponentialOut(Math.max(0, (frame - 1) / panDurationFrames));
  const velocity = Math.abs(t - prevT);
  const motionBlurPx = Math.min(50, velocity * 340);
  const slideX = interpolate(t, [0, 1], [520, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0C10', overflow: 'hidden', fontFamily: 'Montserrat, sans-serif' }}>
      <Img
        src={staticFile('plates/concrete_3d_reel_backdrop_9x16.png')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.08)' }}
      />
      {/* Ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 680,
          height: 680,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,229,255,0.22), transparent 68%)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', perspective: 1200 }}>
        <div
          style={{
            width: '78%',
            maxWidth: 760,
            padding: 46,
            borderRadius: 28,
            background: 'rgba(14, 18, 28, 0.86)',
            border: '1px solid rgba(255,255,255,0.22)',
            boxShadow: '0 45px 95px rgba(0,0,0,0.78)',
            transform: `translateX(${slideX.toFixed(1)}px) rotateY(-12deg) rotateX(6deg)`,
            filter: motionBlurPx > 0.4 ? `blur(${motionBlurPx.toFixed(1)}px)` : undefined,
            color: '#FFFFFF',
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: '#00E5FF', letterSpacing: '0.12em' }}>
            {badge}
          </div>
          <div style={{ fontSize: 52, fontWeight: 900, marginTop: 12, lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: 22, color: '#CBD5E1', marginTop: 14 }}>{subtitle}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 8. LoadingCounterHook
export interface LoadingCounterHookProps {
  label?: string;
  startPct?: number;
  endPct?: number;
  durationInFrames?: number;
  accentColor?: string;
}

export const LoadingCounterHook: React.FC<LoadingCounterHookProps> = ({
  label = 'SYNCING DIRECTOR PIPELINE',
  startPct = 0,
  endPct = 100,
  durationInFrames = 48,
  accentColor = '#00E5FF',
}) => {
  const frame = useCurrentFrame();
  const t = DIRECTOR_EASING.exponentialOut(Math.min(1, frame / Math.max(1, durationInFrames)));
  const pct = Math.round(interpolate(t, [0, 1], [startPct, endPct]));

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        padding: '24px 40px',
        borderRadius: 22,
        background: 'rgba(8, 12, 22, 0.86)',
        border: `1px solid ${accentColor}`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.55)`,
        fontFamily: 'JetBrains Mono, monospace',
        color: '#FFFFFF',
      }}
    >
      <div style={{ fontSize: 14, letterSpacing: '0.12em', color: '#94A3B8' }}>{label}</div>
      <div style={{ fontSize: 72, fontWeight: 900, color: accentColor, lineHeight: 1 }}>{pct}%</div>
      <div style={{ width: 280, height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: accentColor }} />
      </div>
    </div>
  );
};
