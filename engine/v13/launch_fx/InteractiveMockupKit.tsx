import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

/* ============================================================================
 * 1. AppDockLensDive (0:04-0:07 Glossy Dock + Beat Bounce + Center Lens Dive)
 * ========================================================================== */
export interface DockItem {
  label: string;
  accent: string;
  iconUrl?: string;
}

export const AppDockLensDive: React.FC<{
  items: DockItem[];
  diveStartFrame?: number;
  centerIndex?: number;
}> = ({ items, diveStartFrame = 78, centerIndex = Math.floor(items.length / 2) }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const diveProg = interpolate(frame, [diveStartFrame, diveStartFrame + 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dockScale = 1 + Math.pow(diveProg, 3.2) * 34;
  const dockOpacity = interpolate(diveProg, [0.78, 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '22px 30px',
          borderRadius: 34,
          background: 'linear-gradient(180deg, rgba(36,40,52,0.92) 0%, rgba(14,16,22,0.96) 100%)',
          border: '2px solid rgba(255,255,255,0.16)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.22)',
          transform: `scale(${dockScale})`,
          opacity: dockOpacity,
        }}
      >
        {items.map((item, idx) => {
          const isCenter = idx === centerIndex;
          const pop = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 12, stiffness: 190, mass: 0.7 },
          });
          const bounceY = Math.sin(Math.max(0, frame - idx * 5) * 0.22) * (isCenter ? 0 : 6);
          const sz = isCenter ? 132 : 108;

          return (
            <div
              key={item.label}
              style={{
                width: sz,
                height: sz,
                borderRadius: isCenter ? '50%' : 24,
                background: isCenter
                  ? 'radial-gradient(circle at 38% 35%, #2D4059 0%, #090D16 58%, #020305 100%)'
                  : `linear-gradient(145deg, ${item.accent}33 0%, #111520 100%)`,
                border: isCenter ? '5px solid #2A3346' : `2px solid ${item.accent}88`,
                boxShadow: isCenter
                  ? '0 0 36px rgba(56,189,248,0.35), inset 0 0 22px rgba(56,189,248,0.28)'
                  : `0 10px 26px rgba(0,0,0,0.55)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${pop}) translateY(${bounceY}px)`,
              }}
            >
              {item.iconUrl ? (
                <Img src={item.iconUrl} style={{ width: '62%', height: '62%', objectFit: 'contain' }} />
              ) : (
                <span
                  style={{
                    fontFamily: 'Inter, Montserrat, sans-serif',
                    fontWeight: 900,
                    fontSize: isCenter ? 22 : 28,
                    color: '#FFFFFF',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {item.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. ViewfinderTimelineUI (0:07-0:10 3D Tilted Camera HUD + NLE Filmstrip)
 * ========================================================================== */
export const ViewfinderTimelineUI: React.FC<{
  clips: string[];
  accentColor?: string;
  lensLabel?: string;
}> = ({ clips, accentColor = '#D7FF2F', lensLabel = '35 MM  T1.4' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clipIdx = clips.length > 0 ? Math.floor(frame / 28) % clips.length : 0;
  const playheadPct = interpolate(frame, [0, 180], [6, 94], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sec = Math.floor(frame / fps);
  const rem = frame % fps;
  const tc = `00:00:${String(sec).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        perspective: 1200,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: 1320,
          transform: `rotateX(6deg) rotateY(${Math.sin(frame * 0.03) * 4.5}deg)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {/* Main Viewfinder Monitor */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 670,
            borderRadius: 26,
            overflow: 'hidden',
            border: '2px solid rgba(255,255,255,0.2)',
            backgroundColor: '#0E121A',
            boxShadow: '0 32px 90px rgba(0,0,0,0.85)',
          }}
        >
          {clips[clipIdx] ? (
            <Img src={clips[clipIdx]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : null}
          {/* Top HUD */}
          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 34,
              right: 34,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'Roboto Mono, monospace',
              fontWeight: 700,
              fontSize: 22,
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: '#FF2E54',
                  opacity: frame % 30 < 20 ? 1 : 0.25,
                }}
              />
              REC
            </div>
            <div>{lensLabel}</div>
          </div>
          {/* Bottom HUD */}
          <div
            style={{
              position: 'absolute',
              bottom: 26,
              left: 34,
              right: 34,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'Roboto Mono, monospace',
              fontWeight: 700,
              fontSize: 22,
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            }}
          >
            <div>{tc}</div>
            <div>{fps} FPS</div>
          </div>
        </div>

        {/* Bottom NLE Filmstrip + Playhead */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 118,
            borderRadius: 16,
            overflow: 'hidden',
            border: '2px solid rgba(255,255,255,0.16)',
            backgroundColor: '#121620',
            display: 'flex',
          }}
        >
          {clips.slice(0, 7).map((url, idx) => (
            <div key={idx} style={{ flex: 1, height: '100%', borderRight: '1px solid #000' }}>
              <Img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: idx === clipIdx ? 1 : 0.55 }} />
            </div>
          ))}
          {/* Playhead */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${playheadPct}%`,
              width: 4,
              backgroundColor: accentColor,
              boxShadow: `0 0 18px ${accentColor}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. PromptWaveReveal (0:11-0:13 Prompt Click -> Glowing Radial Before/After)
 * ========================================================================== */
export const PromptWaveReveal: React.FC<{
  beforeUrl: string;
  afterUrl: string;
  brandTag?: string;
  promptText: string;
  ctaLabel?: string;
  accentColor?: string;
  clickFrame?: number;
}> = ({
  beforeUrl,
  afterUrl,
  brandTag = 'Studio',
  promptText,
  ctaLabel = 'Generate',
  accentColor = '#D7FF2F',
  clickFrame = 42,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cursorMove = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const clickPress = frame >= clickFrame && frame <= clickFrame + 6 ? 0.88 : 1.0;

  const waveRadius = interpolate(frame, [clickFrame + 4, clickFrame + 46], [0, 155], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cx = interpolate(cursorMove, [0, 1], [1560, 1265]);
  const cy = interpolate(cursorMove, [0, 1], [980, 868]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Main Before / After Viewport */}
      <div
        style={{
          position: 'relative',
          width: 1280,
          height: 680,
          borderRadius: 28,
          overflow: 'hidden',
          border: `2px solid ${accentColor}55`,
          boxShadow: '0 30px 90px rgba(0,0,0,0.85)',
          marginBottom: 96,
        }}
      >
        {beforeUrl ? (
          <Img src={beforeUrl} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null}
        {afterUrl ? (
          <Img
            src={afterUrl}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              clipPath: `circle(${waveRadius}% at 82% 95%)`,
            }}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(9,12,18,0.78)',
            border: '1px solid rgba(255,255,255,0.22)',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: 22,
            color: '#FFFFFF',
          }}
        >
          {waveRadius > 55 ? 'Generated' : 'Original'}
        </div>
      </div>

      {/* Floating Prompt Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 112,
          width: 1120,
          height: 92,
          borderRadius: 24,
          backgroundColor: '#12151E',
          border: '2px solid rgba(255,255,255,0.16)',
          boxShadow: `0 18px 60px rgba(0,0,0,0.75), 0 0 36px ${accentColor}22`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px 0 30px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 26, color: accentColor }}>
            {brandTag}
          </span>
          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 28, color: '#E8EDF5' }}>
            {promptText}
          </span>
        </div>
        <div
          style={{
            padding: '16px 34px',
            borderRadius: 16,
            backgroundColor: accentColor,
            color: '#090C12',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 900,
            fontSize: 26,
            transform: `scale(${clickPress})`,
          }}
        >
          {ctaLabel}
        </div>
      </div>

      {/* Animated Vector Cursor */}
      <Img
        src={staticFile('assets/fx_overlays/cursor_pointer.svg')}
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width: 56,
          height: 56,
          transform: `scale(${clickPress})`,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 4. ScissorsFilmCut (0:22 Animated Chrome Scissors Slicing 35mm Filmstrip)
 * ========================================================================== */
export const ScissorsFilmCut: React.FC<{
  frames: string[];
  headline?: string;
  snipFrame?: number;
}> = ({ frames, headline = 'Cut it.', snipFrame = 28 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const snip = spring({
    frame: Math.max(0, frame - snipFrame),
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.6 },
  });

  const leftDrop = interpolate(snip, [0, 1], [0, 44]);
  const rightDrop = interpolate(snip, [0, 1], [0, 56]);
  const bladeOpen = interpolate(snip, [0, 1], [26, -4]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Left Filmstrip Half */}
      <div
        style={{
          position: 'absolute',
          width: 1120,
          height: 290,
          clipPath: 'inset(0 50% 0 0)',
          transform: `rotate(${-4 - snip * 7}deg) translate(${-snip * 28}px, ${leftDrop}px)`,
          display: 'flex',
          gap: 10,
          padding: '24px 18px',
          backgroundColor: '#161922',
          borderTop: '14px dashed rgba(255,255,255,0.28)',
          borderBottom: '14px dashed rgba(255,255,255,0.28)',
          borderRadius: 10,
        }}
      >
        {frames.slice(0, 4).map((u, i) => (
          <Img key={i} src={u} style={{ flex: 1, height: '100%', objectFit: 'cover', borderRadius: 6 }} />
        ))}
      </div>

      {/* Right Filmstrip Half */}
      <div
        style={{
          position: 'absolute',
          width: 1120,
          height: 290,
          clipPath: 'inset(0 0 0 50%)',
          transform: `rotate(${-4 + snip * 8}deg) translate(${snip * 30}px, ${rightDrop}px)`,
          display: 'flex',
          gap: 10,
          padding: '24px 18px',
          backgroundColor: '#161922',
          borderTop: '14px dashed rgba(255,255,255,0.28)',
          borderBottom: '14px dashed rgba(255,255,255,0.28)',
          borderRadius: 10,
        }}
      >
        {frames.slice(0, 4).map((u, i) => (
          <Img key={i} src={u} style={{ flex: 1, height: '100%', objectFit: 'cover', borderRadius: 6 }} />
        ))}
      </div>

      {/* Bold Headline */}
      <div
        style={{
          position: 'absolute',
          fontFamily: 'Inter, Montserrat, sans-serif',
          fontWeight: 900,
          fontSize: 152,
          color: '#FFFFFF',
          letterSpacing: '-0.04em',
          textShadow: '0 10px 36px rgba(0,0,0,0.85)',
        }}
      >
        {headline}
      </div>

      {/* Pivoted Two-Blade Chrome Scissors */}
      <div style={{ position: 'absolute', width: 260, height: 130, transform: 'rotate(-90deg)' }}>
        <Img
          src={staticFile('assets/fx_overlays/scissors_blade_top.svg')}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            transformOrigin: '41% 51%',
            transform: `rotate(${-bladeOpen}deg)`,
          }}
        />
        <Img
          src={staticFile('assets/fx_overlays/scissors_blade_bottom.svg')}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            transformOrigin: '41% 51%',
            transform: `rotate(${bladeOpen}deg)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 5. VerticalFeatureWheel (0:26-0:28 3D Vertical Slot-Roller Feature Stack)
 * ========================================================================== */
export interface WheelFeature {
  title: string;
  color: string;
}

export const VerticalFeatureWheel: React.FC<{
  features: WheelFeature[];
  framesPerItem?: number;
}> = ({ features, framesPerItem = 24 }) => {
  const frame = useCurrentFrame();
  const activeFloat = Math.min(features.length - 1, frame / Math.max(1, framesPerItem));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {features.map((feat, idx) => {
        const dist = idx - activeFloat;
        const absDist = Math.abs(dist);
        const y = dist * 165;
        const scale = interpolate(absDist, [0, 1.2, 2.5], [1.14, 0.82, 0.58], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const opacity = interpolate(absDist, [0, 1.1, 2.2], [1, 0.34, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={feat.title}
            style={{
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              transform: `translateY(${y}px) scale(${scale})`,
              opacity,
            }}
          >
            <div
              style={{
                width: 86,
                height: 86,
                borderRadius: 22,
                background: `linear-gradient(135deg, ${feat.color}44 0%, #111622 100%)`,
                border: `3px solid ${feat.color}`,
                boxShadow: `0 0 28px ${feat.color}55`,
              }}
            />
            <span
              style={{
                fontFamily: 'Inter, Montserrat, sans-serif',
                fontWeight: 900,
                fontSize: 108,
                letterSpacing: '-0.03em',
                color: feat.color,
              }}
            >
              {feat.title}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
