import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { easeOutBack, easeOutExpo, microFloat, staggerProgress } from './curves';

/* ============================================================================
 * 1. AnimatedBarChart: Spring-rising multi-column data chart (Vox / Bloomberg)
 * ========================================================================== */
export interface BarDatum {
  label: string;
  tag: string;
  value: number;
  suffix?: string;
  color: string;
}

export const AnimatedBarChart: React.FC<{
  title: string;
  data: BarDatum[];
  maxValue?: number;
  width?: number;
  height?: number;
}> = ({ title, data, maxValue, width = 900, height = 350 }) => {
  const frame = useCurrentFrame();
  const maxV = maxValue ?? Math.max(...data.map((d) => d.value), 1) * 1.15;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 18,
        backgroundColor: 'rgba(9, 12, 18, 0.88)',
        border: '2px solid rgba(0, 230, 118, 0.72)',
        padding: '22px 30px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transform: `translateY(${microFloat(frame, 2.5)}px)`,
      }}
    >
      <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 20, color: '#FFB300' }}>
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: height - 115, gap: 22 }}>
        {data.map((item, idx) => {
          const p = easeOutBack(staggerProgress(frame, idx, 10, 22), 1.15);
          const pct = Math.min(100, (item.value / maxV) * 100 * Math.max(0, p));
          return (
            <div key={item.label} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
              <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 38, color: item.color, marginBottom: 6 }}>
                {(item.value * Math.min(1, p)).toFixed(1)}{item.suffix ?? ''}
              </div>
              <div
                style={{
                  width: '78%',
                  height: `${Math.max(3, pct)}%`,
                  borderRadius: '10px 10px 4px 4px',
                  backgroundColor: item.color,
                  border: '2px solid rgba(255,255,255,0.65)',
                }}
              />
              <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 18, color: '#FFFFFF', marginTop: 10 }}>
                {item.label}
              </div>
              <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 14, color: item.color }}>
                {item.tag}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. AnimatedAreaSparkline: Real-time SVG glowing trajectory graph
 * ========================================================================== */
export interface SparkPoint {
  label: string;
  valueLabel: string;
  value: number;
}

export const AnimatedAreaSparkline: React.FC<{
  title: string;
  points: SparkPoint[];
  width?: number;
  height?: number;
  accentColor?: string;
  durationFrames?: number;
}> = ({ title, points, width = 900, height = 310, accentColor = '#00E676', durationFrames = 48 }) => {
  const frame = useCurrentFrame();
  const prog = easeOutExpo(frame / Math.max(1, durationFrames));

  const padX = 64;
  const padTop = 68;
  const padBot = 52;
  const minV = Math.min(...points.map((p) => p.value)) * 0.88;
  const maxV = Math.max(...points.map((p) => p.value)) * 1.08;

  const coords = points.map((pt, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = height - padBot - ((pt.value - minV) / Math.max(1e-5, maxV - minV)) * (height - padTop - padBot);
    return { ...pt, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padBot} L ${coords[0].x} ${height - padBot} Z`;
  const clipW = padX + prog * (width - padX * 2);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 18,
        backgroundColor: 'rgba(9, 12, 18, 0.88)',
        border: `2px solid ${accentColor}99`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 18, left: 26, fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 18, color: '#FFB300' }}>
        {title}
      </div>
      <svg width={width} height={height}>
        <defs>
          <clipPath id="sparkClip">
            <rect x={0} y={0} width={clipW} height={height} />
          </clipPath>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.38" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <g clipPath="url(#sparkClip)">
          <path d={areaPath} fill="url(#sparkFill)" />
          <path d={linePath} fill="none" stroke={accentColor} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {coords.map((c, idx) => {
          const threshold = idx / Math.max(1, coords.length - 1);
          if (prog < threshold - 0.02) return null;
          return (
            <g key={c.label}>
              <circle cx={c.x} cy={c.y} r={8} fill={accentColor} stroke="#090C12" strokeWidth={2.5} />
              <text x={c.x} y={c.y - 18} textAnchor="middle" fill="#FFFFFF" fontFamily="Roboto Mono, monospace" fontWeight="700" fontSize={18}>
                {c.valueLabel}
              </text>
              <text x={c.x} y={height - 18} textAnchor="middle" fill="#B6C2D6" fontFamily="Roboto Mono, monospace" fontWeight="700" fontSize={16}>
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. RadialDonutGauge: Smooth animated SVG ring gauge for split/share metrics
 * ========================================================================== */
export const RadialDonutGauge: React.FC<{
  percent: number;
  label: string;
  primaryColor?: string;
  secondaryColor?: string;
  size?: number;
  durationFrames?: number;
}> = ({
  percent,
  label,
  primaryColor = '#2979FF',
  secondaryColor = '#00E676',
  size = 152,
  durationFrames = 32,
}) => {
  const frame = useCurrentFrame();
  const p = easeOutExpo(frame / Math.max(1, durationFrames));
  const r = size * 0.39;
  const circ = 2 * Math.PI * r;
  const filled = (percent / 100) * circ * p;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={secondaryColor} strokeWidth={16} strokeOpacity={0.35} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={primaryColor}
          strokeWidth={16}
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 36, color: '#FFFFFF', lineHeight: 1 }}>
          {Math.round(percent * p)}%
        </div>
        <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 15, color: primaryColor }}>
          {label}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. KineticCaptionEngine: Word-by-word active highlight pill captions
 * ========================================================================== */
export const KineticCaptionEngine: React.FC<{
  words: string[];
  activeWordIndex: number;
  highlightColor?: string;
}> = ({ words, activeWordIndex, highlightColor = '#00E676' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame % 12, fps, config: { damping: 14, stiffness: 220 } });

  return (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 10,
        padding: '12px 26px',
        borderRadius: 14,
        backgroundColor: 'rgba(9, 12, 18, 0.9)',
        border: `2px solid ${highlightColor}`,
      }}
    >
      {words.map((w, idx) => {
        const isActive = idx === activeWordIndex;
        return (
          <span
            key={`${w}-${idx}`}
            style={{
              fontFamily: 'Inter, Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 34,
              color: isActive ? '#090C12' : '#FFFFFF',
              backgroundColor: isActive ? highlightColor : 'transparent',
              padding: isActive ? '2px 10px' : '2px 2px',
              borderRadius: 8,
              transform: isActive ? `scale(${interpolate(pop, [0, 1], [1.14, 1.0])})` : 'none',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 5. ImpactStampSlam: Angled rubber-stamp slam (VERIFIED, 41x FASTER!, BREAKING)
 * ========================================================================== */
export const ImpactStampSlam: React.FC<{
  title: string;
  subtitle: string;
  color?: string;
  angleDeg?: number;
}> = ({ title, subtitle, color = '#FF2E54', angleDeg = -8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 240, mass: 0.7 } });
  const scale = interpolate(slam, [0, 1], [2.1, 1.0]);

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '14px 32px',
        borderRadius: 14,
        backgroundColor: 'rgba(9, 12, 18, 0.92)',
        border: `5px solid ${color}`,
        boxShadow: `0 12px 36px rgba(0,0,0,0.75), 0 0 28px ${color}44`,
        transform: `rotate(${angleDeg}deg) scale(${scale})`,
        opacity: Math.min(1, frame / 3),
      }}
    >
      <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 48, color, letterSpacing: '0.02em', lineHeight: 1 }}>
        {title}
      </div>
      <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 17, color: '#FFFFFF', marginTop: 4 }}>
        {subtitle}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. GlassBentoGrid: Apple Keynote / Linear frosted dark Bento feature showcase
 * ========================================================================== */
export interface BentoTile {
  kicker: string;
  headline: string;
  accent: string;
}

export const GlassBentoGrid: React.FC<{ tiles: BentoTile[]; width?: number }> = ({ tiles, width = 900 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
      {tiles.map((t, idx) => {
        const p = easeOutBack(staggerProgress(frame, idx, 6, 16), 1.2);
        return (
          <div
            key={t.headline}
            style={{
              padding: '24px 26px',
              borderRadius: 18,
              backgroundColor: 'rgba(12, 16, 24, 0.88)',
              border: `2px solid ${t.accent}88`,
              transform: `scale(${Math.max(0.05, p)}) translateY(${microFloat(frame, 2.2, 0.05, idx)}px)`,
              opacity: Math.min(1, p),
            }}
          >
            <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 16, color: t.accent }}>
              {t.kicker}
            </div>
            <div style={{ fontFamily: 'Inter, Montserrat, sans-serif', fontWeight: 900, fontSize: 32, color: '#FFFFFF', marginTop: 8 }}>
              {t.headline}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 7. BinaryDebateCTA: High-CTR pulsing YES/NO or A/B interactive Shorts Outro
 * ========================================================================== */
export const BinaryDebateCTA: React.FC<{
  question: string;
  leftLabel: string;
  leftSub: string;
  rightLabel: string;
  rightSub: string;
  footerPrompt?: string;
  width?: number;
}> = ({
  question,
  leftLabel,
  leftSub,
  rightLabel,
  rightSub,
  footerPrompt = 'COMMENT YOUR PICK RIGHT NOW!',
  width = 900,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.24) * 0.025;

  return (
    <div
      style={{
        width,
        padding: '28px 30px',
        borderRadius: 20,
        backgroundColor: 'rgba(9, 12, 18, 0.92)',
        border: '3px solid #FFB300',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
      }}
    >
      <div style={{ fontFamily: 'Inter, Montserrat, sans-serif', fontWeight: 900, fontSize: 34, color: '#FFFFFF', textAlign: 'center' }}>
        {question}
      </div>
      <div style={{ display: 'flex', width: '100%', gap: 22, transform: `scale(${pulse})` }}>
        <div style={{ flex: 1, padding: '20px 16px', borderRadius: 16, backgroundColor: '#00E676', textAlign: 'center', border: '3px solid #FFFFFF' }}>
          <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 48, color: '#090C12', lineHeight: 1 }}>{leftLabel}</div>
          <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 17, color: '#090C12', marginTop: 6 }}>{leftSub}</div>
        </div>
        <div style={{ flex: 1, padding: '20px 16px', borderRadius: 16, backgroundColor: '#FF2E54', textAlign: 'center', border: '3px solid #FFFFFF' }}>
          <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 48, color: '#FFFFFF', lineHeight: 1 }}>{rightLabel}</div>
          <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 17, color: '#FFFFFF', marginTop: 6 }}>{rightSub}</div>
        </div>
      </div>
      <div style={{ padding: '12px 32px', borderRadius: 12, backgroundColor: '#FFB300', fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 26, color: '#090C12' }}>
        {footerPrompt}
      </div>
    </div>
  );
};
