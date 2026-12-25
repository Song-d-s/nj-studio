import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { DIRECTOR_EASING } from '../../director/visual_tokens';
import { BrandIcon } from './BrandIcon';
import { DeviceScreenPortal, MacroDOFOverlay } from './StagePrimitives';

export interface ShallowDOFCodeMacroProps {
  filename?: string;
  lines: string[];
  revealFramesPerLine?: number;
  rotX?: number;
  rotY?: number;
  width?: number;
}

export const ShallowDOFCodeMacro: React.FC<ShallowDOFCodeMacroProps> = ({
  filename = 'director_scene.tsx',
  lines,
  revealFramesPerLine = 6,
  rotX = 10,
  rotY = -14,
  width = 860,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        perspective: 1200,
        background: '#05070D',
      }}
    >
      <div
        style={{
          width,
          borderRadius: 20,
          padding: 28,
          background: '#0B101C',
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.72)',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${1 + Math.min(0.05, frame * 0.0005)})`,
          fontFamily: 'JetBrains Mono, monospace',
          color: '#E2E8F0',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingBottom: 14,
            marginBottom: 16,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            fontSize: 13,
            color: '#94A3B8',
          }}
        >
          <BrandIcon name="vscode" size={20} />
          <span>{filename}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 19, lineHeight: 1.5 }}>
          {lines.map((line, i) => {
            const p = DIRECTOR_EASING.exponentialOut(
              Math.max(0, Math.min(1, (frame - i * revealFramesPerLine) / 10))
            );
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 16,
                  opacity: p,
                  transform: `translateX(${(1 - p) * 18}px)`,
                }}
              >
                <span style={{ color: '#475569', userSelect: 'none', width: 26 }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span style={{ color: line.includes('return') || line.includes('export') ? '#64D2FF' : '#F8FAFC' }}>
                  {line}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <MacroDOFOverlay focalTopPercent={26} focalBottomPercent={74} blurStrength={6} />
    </AbsoluteFill>
  );
};

export interface SlopVsDirectorSplitProps {
  stampText?: string;
  stampFrame?: number;
  leftTitle?: string;
  leftBullets?: string[];
  rightTitle?: string;
  rightBullets?: string[];
}

export const SlopVsDirectorSplit: React.FC<SlopVsDirectorSplitProps> = ({
  stampText = 'SLOP',
  stampFrame = 18,
  leftTitle = 'Generic Prompt',
  leftBullets = ['Flat hard cuts', 'Tiny floating captions', 'Default linear eases'],
  rightTitle = 'Director Engine',
  rightBullets = ['Portal 3D camera', 'Diegetic UI typography', 'Exponential optics'],
}) => {
  const frame = useCurrentFrame();
  const stampActive = frame >= stampFrame;
  const stampT = stampActive
    ? DIRECTOR_EASING.exponentialOut(Math.min(1, (frame - stampFrame) / 10))
    : 0;
  const shakeDecay = stampActive ? Math.max(0, 1 - (frame - stampFrame) / 10) : 0;
  const shakeX = Math.sin(frame * 2.7) * 6 * shakeDecay;
  const shakeY = Math.cos(frame * 3.1) * 5 * shakeDecay;

  return (
    <AbsoluteFill
      style={{
        background: '#07090F',
        padding: '56px 140px',
        display: 'flex',
        flexDirection: 'row',
        gap: 32,
        alignItems: 'stretch',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Left: Ugly retro wireframe slop card */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          borderRadius: 16,
          padding: 36,
          backgroundColor: '#161616',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          border: '2px dashed #52525B',
          color: '#A1A1AA',
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          overflow: 'hidden',
        }}
      >
        <div style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', color: '#71717A' }}>
          BEFORE
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 10, color: '#D4D4D8' }}>
          {leftTitle}
        </div>
        <ul style={{ marginTop: 28, fontSize: 22, lineHeight: 1.8, paddingLeft: 24 }}>
          {leftBullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>

        {stampActive && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '54%',
              transform: `translate(-50%, -50%) rotate(-14deg) scale(${interpolate(stampT, [0, 1], [1.9, 1])})`,
              border: '8px solid #FF2A55',
              color: '#FF2A55',
              padding: '10px 36px',
              borderRadius: 12,
              fontSize: 72,
              fontWeight: 900,
              letterSpacing: '0.08em',
              opacity: stampT,
              background: 'rgba(255, 42, 85, 0.08)',
              boxShadow: '0 0 36px rgba(255,42,85,0.35)',
            }}
          >
            {stampText}
          </div>
        )}
      </div>

      {/* Right: Clean Director output */}
      <div
        style={{
          flex: 1,
          borderRadius: 24,
          padding: 36,
          background: 'linear-gradient(155deg, rgba(10,132,255,0.22), rgba(15,23,42,0.92))',
          border: '1px solid rgba(100, 210, 255, 0.42)',
          boxShadow: '0 32px 80px rgba(10,132,255,0.18)',
          color: '#F8FAFC',
        }}
      >
        <div style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', color: '#64D2FF' }}>
          AFTER
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, marginTop: 10 }}>{rightTitle}</div>
        <ul style={{ marginTop: 28, fontSize: 22, lineHeight: 1.8, paddingLeft: 24, color: '#E2E8F0' }}>
          {rightBullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
    </AbsoluteFill>
  );
};

export interface YouTubePlayerMetaRevealProps {
  videoTitle: string;
  channelName?: string;
  showChecklist?: boolean;
  checklistItems?: string[];
  tastePercent?: number;
}

export const YouTubePlayerMetaReveal: React.FC<YouTubePlayerMetaRevealProps> = ({
  videoTitle,
  channelName = 'NJ Studio',
  showChecklist = true,
  checklistItems = ['Cut', 'Motion', 'Sound', 'Captions'],
  tastePercent = 96,
}) => {
  const frame = useCurrentFrame();
  const titleChars = Math.floor(
    DIRECTOR_EASING.exponentialOut(Math.min(1, frame / 45)) * videoTitle.length
  );
  const scrubPct = Math.min(92, 18 + frame * 0.65);
  const subscribed = frame >= 36;

  return (
    <AbsoluteFill>
      <Img
        src={staticFile('plates/director_apple_silk_cobalt_16x9.png')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div style={{ position: 'absolute', inset: 48 }}>
        <DeviceScreenPortal mode="chrome_browser" url="youtube.com/watch?v=director-v10">
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: 28,
              display: 'flex',
              gap: 28,
              background: '#0F0F12',
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {/* Main video + meta */}
            <div style={{ flex: 2.1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: '#050608',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                <Img
                  src={staticFile('plates/director_meadow_hill_16x9.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 6,
                    background: 'rgba(255,255,255,0.2)',
                  }}
                >
                  <div style={{ width: `${scrubPct}%`, height: '100%', background: '#FF0033' }} />
                </div>
              </div>

              <div style={{ fontSize: 26, fontWeight: 700, minHeight: 36 }}>
                {videoTitle.slice(0, titleChars)}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <BrandIcon name="youtube" size={30} />
                  <span style={{ fontSize: 18, fontWeight: 600 }}>{channelName}</span>
                </div>
                <div
                  style={{
                    padding: '10px 22px',
                    borderRadius: 999,
                    background: subscribed ? 'rgba(255,255,255,0.14)' : '#FFFFFF',
                    color: subscribed ? '#FFFFFF' : '#0F0F12',
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {subscribed ? 'Subscribed' : 'Subscribe'}
                </div>
              </div>
            </div>

            {/* Right column: Checklist + Recommended */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {showChecklist && (
                <div
                  style={{
                    borderRadius: 16,
                    padding: 20,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#64D2FF', marginBottom: 12 }}>
                    DIRECTOR CHECKLIST
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {checklistItems.map((item, idx) => {
                      const checked = frame >= 10 + idx * 9;
                      return (
                        <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 16 }}>
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: checked ? '#0A84FF' : 'rgba(255,255,255,0.1)',
                              fontSize: 13,
                              fontWeight: 800,
                            }}
                          >
                            {checked ? '✓' : ''}
                          </span>
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ marginTop: 16, fontSize: 13, color: '#94A3B8' }}>
                    Taste: {tastePercent}%
                  </div>
                </div>
              )}

              {[
                { title: 'Resume Architect', views: '142K views' },
                { title: 'Neural Voice AI', views: '89K views' },
                { title: 'Runforge IDE', views: '210K views' },
                { title: 'DSA Visualizer', views: '56K views' },
              ].map((card) => (
                <div
                  key={card.title}
                  style={{
                    display: 'flex',
                    gap: 12,
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ width: 112, height: 64, borderRadius: 8, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(45deg, #1A1A1E, #2A2A30)' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#F8FAFC', lineHeight: 1.3 }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                      {channelName} • {card.views}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DeviceScreenPortal>
      </div>
    </AbsoluteFill>
  );
};

export interface MacOSDockBarProps {
  apps: string[];
  activeIndex?: number;
  iconSize?: number;
}

export const MacOSDockBar: React.FC<MacOSDockBarProps> = ({
  apps,
  activeIndex = 0,
  iconSize = 52,
}) => {
  const frame = useCurrentFrame();
  const hoverPulse = DIRECTOR_EASING.exponentialOut(Math.min(1, frame / 20));

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'flex-end',
        gap: 14,
        padding: '12px 20px',
        borderRadius: 24,
        background: 'rgba(255, 255, 255, 0.16)',
        backdropFilter: 'blur(26px) saturate(180%)',
        WebkitBackdropFilter: 'blur(26px) saturate(180%)',
        border: '1px solid rgba(255,255,255,0.3)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
      }}
    >
      {apps.map((app, idx) => {
        const dist = Math.abs(idx - activeIndex);
        const boost = dist === 0 ? 1 + 0.28 * hoverPulse : dist === 1 ? 1 + 0.12 * hoverPulse : 1;
        return (
          <div
            key={`${app}-${idx}`}
            style={{
              transform: `scale(${boost}) translateY(${-(boost - 1) * 18}px)`,
              transformOrigin: 'bottom center',
            }}
          >
            <BrandIcon name={app} size={iconSize} />
          </div>
        );
      })}
    </div>
  );
};
