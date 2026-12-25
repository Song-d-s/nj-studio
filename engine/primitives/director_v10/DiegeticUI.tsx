import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { DIRECTOR_EASING } from '../../director/visual_tokens';
import { BrandIcon } from './BrandIcon';

export interface DiegeticChatUIProps {
  variant: 'ig_dm' | 'imessage' | 'whatsapp';
  senderName?: string;
  incomingMessages: string[];
  replyText: string;
  typingStartFrame?: number;
  sendFrame?: number;
  width?: number;
}

export const DiegeticChatUI: React.FC<DiegeticChatUIProps> = ({
  variant,
  senderName = 'Shawn',
  incomingMessages,
  replyText,
  typingStartFrame = 18,
  sendFrame = 78,
  width = 620,
}) => {
  const frame = useCurrentFrame();
  const typeDuration = Math.max(12, sendFrame - typingStartFrame - 8);
  const progress = Math.max(0, Math.min(1, (frame - typingStartFrame) / typeDuration));
  const typedCount = Math.floor(progress * replyText.length);
  const typedSlice = frame >= sendFrame ? '' : replyText.slice(0, typedCount);
  const caretOn = frame % 24 < 12 && frame < sendFrame;
  const sent = frame >= sendFrame;

  const sentProgress = sent
    ? DIRECTOR_EASING.exponentialOut(Math.min(1, (frame - sendFrame) / 14))
    : 0;
  const sendScale =
    frame >= sendFrame - 4 && frame <= sendFrame + 4
      ? interpolate(frame, [sendFrame - 4, sendFrame, sendFrame + 4], [1, 0.86, 1])
      : 1;

  const accent =
    variant === 'whatsapp' ? '#25D366' : variant === 'ig_dm' ? '#E1306C' : '#0A84FF';
  const iconName = variant === 'whatsapp' ? 'whatsapp' : variant === 'ig_dm' ? 'instagram' : 'apple';

  return (
    <div
      style={{
        width,
        borderRadius: 28,
        padding: 24,
        background: 'rgba(15, 19, 30, 0.86)',
        backdropFilter: 'blur(26px) saturate(180%)',
        WebkitBackdropFilter: 'blur(26px) saturate(180%)',
        border: '1px solid rgba(255,255,255,0.22)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.55)',
        fontFamily: 'Inter, sans-serif',
        color: '#F8FAFC',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <BrandIcon name={iconName} size={32} />
        <div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{senderName}</div>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>
            {variant === 'ig_dm'
              ? 'Instagram Direct'
              : variant === 'whatsapp'
                ? 'WhatsApp'
                : 'iMessage'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 160 }}>
        {incomingMessages.map((msg, idx) => {
          const appear = DIRECTOR_EASING.exponentialOut(Math.max(0, Math.min(1, (frame - idx * 10) / 14)));
          return (
            <div
              key={idx}
              style={{
                alignSelf: 'flex-start',
                maxWidth: '82%',
                padding: '12px 16px',
                borderRadius: '18px 18px 18px 6px',
                background: 'rgba(255,255,255,0.11)',
                fontSize: 16,
                lineHeight: 1.45,
                opacity: appear,
                transform: `translateY(${(1 - appear) * 14}px)`,
              }}
            >
              {msg}
            </div>
          );
        })}

        {sent && (
          <div
            style={{
              alignSelf: 'flex-end',
              maxWidth: '82%',
              padding: '12px 16px',
              borderRadius: '18px 18px 6px 18px',
              background: accent,
              color: variant === 'whatsapp' ? '#052E16' : '#FFFFFF',
              fontSize: 16,
              fontWeight: 600,
              lineHeight: 1.45,
              opacity: sentProgress,
              transform: `translateY(${(1 - sentProgress) * 18}px) scale(${0.96 + sentProgress * 0.04})`,
            }}
          >
            {replyText}
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 14px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.16)',
        }}
      >
        <div style={{ flex: 1, fontSize: 15, color: typedSlice ? '#F8FAFC' : '#64748B', minHeight: 22 }}>
          {typedSlice || (sent ? 'Message...' : '')}
          {caretOn && <span style={{ color: accent, fontWeight: 700 }}>|</span>}
        </div>
        <div
          style={{
            padding: '7px 16px',
            borderRadius: 999,
            background: accent,
            color: variant === 'whatsapp' ? '#052E16' : '#FFFFFF',
            fontSize: 13,
            fontWeight: 700,
            transform: `scale(${sendScale})`,
          }}
        >
          Send
        </div>
      </div>
    </div>
  );
};

export interface DiegeticSearchAndPromptProps {
  variant: 'google_search' | 'claude_prompt' | 'openai_prompt' | 'gemini_prompt';
  query: string;
  chips?: string[];
  typingStartFrame?: number;
  typingDurationFrames?: number;
  width?: number;
}

export const DiegeticSearchAndPrompt: React.FC<DiegeticSearchAndPromptProps> = ({
  variant,
  query,
  chips = ['60fps', 'Diegetic UI', 'Optical DOF'],
  typingStartFrame = 8,
  typingDurationFrames = 48,
  width = 760,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - typingStartFrame) / Math.max(1, typingDurationFrames)));
  const typed = query.slice(0, Math.floor(progress * query.length));
  const caretOn = frame % 22 < 11;

  const brandMap = {
    google_search: { icon: 'google', label: 'Google Search', accent: '#4285F4' },
    claude_prompt: { icon: 'claude', label: 'Claude', accent: '#D97757' },
    openai_prompt: { icon: 'openai', label: 'ChatGPT', accent: '#10A37F' },
    gemini_prompt: { icon: 'gemini', label: 'Gemini', accent: '#4E8DF5' },
  } as const;

  const meta = brandMap[variant];

  return (
    <div
      style={{
        width,
        borderRadius: 24,
        padding: '22px 26px',
        background: 'rgba(13, 17, 28, 0.88)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        border: '1px solid rgba(255,255,255,0.22)',
        boxShadow: '0 28px 72px rgba(0,0,0,0.5)',
        fontFamily: 'Inter, sans-serif',
        color: '#F8FAFC',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <BrandIcon name={meta.icon} size={32} />
        <div
          style={{
            flex: 1,
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '-0.02em',
            minHeight: 30,
          }}
        >
          {typed}
          {caretOn && <span style={{ color: meta.accent }}>|</span>}
        </div>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 999,
            background: meta.accent,
            color: '#FFFFFF',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {variant === 'google_search' ? 'Search' : 'Run'}
        </div>
      </div>

      {chips.length > 0 && (
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          {chips.map((chip, idx) => {
            const chipIn = DIRECTOR_EASING.exponentialOut(
              Math.max(0, Math.min(1, (frame - typingStartFrame - idx * 6) / 14))
            );
            return (
              <span
                key={chip}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  fontSize: 13,
                  color: '#CBD5E1',
                  opacity: chipIn,
                  transform: `translateY(${(1 - chipIn) * 8}px)`,
                }}
              >
                {chip}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export interface AppleGlassMotionCardProps {
  mode: 'slider' | 'kinetic_waveform';
  title: string;
  subtitle?: string;
  silkVariant?: 'cobalt' | 'gold';
  transparentBg?: boolean;
  startValue?: number;
  endValue?: number;
  kineticWords?: string[];
  width?: number;
  height?: number;
}

export const AppleGlassMotionCard: React.FC<AppleGlassMotionCardProps> = ({
  mode,
  title,
  subtitle = 'Director Taste Intensity',
  silkVariant = 'cobalt',
  transparentBg = false,
  startValue = 20,
  endValue = 94,
  kineticWords = ['CUT', 'MOTION', 'OPTICS', 'SOUND'],
  width = 820,
  height = 420,
}) => {
  const frame = useCurrentFrame();
  const t = DIRECTOR_EASING.exponentialOut(Math.max(0, Math.min(1, frame / 55)));
  const currentPct = Math.round(interpolate(t, [0, 1], [startValue, endValue]));
  const platePath =
    silkVariant === 'gold'
      ? 'plates/director_apple_silk_gold_16x9.png'
      : 'plates/director_apple_silk_cobalt_16x9.png';

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      {!transparentBg && (
        <Img
          src={staticFile(platePath)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      <div
        style={{
          position: 'relative',
          width,
          height,
          borderRadius: 34,
          padding: 40,
          background: 'rgba(255, 255, 255, 0.14)',
          backdropFilter: 'blur(28px) saturate(180%)',
          WebkitBackdropFilter: 'blur(28px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.42)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.45)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.8 }}>
            {subtitle}
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 8 }}>
            {title}
          </div>
        </div>

        {mode === 'slider' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: 18, fontWeight: 600 }}>
              <span>Intensity</span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{currentPct}%</span>
            </div>
            <div
              style={{
                height: 22,
                borderRadius: 999,
                background: 'rgba(0,0,0,0.28)',
                border: '1px solid rgba(255,255,255,0.25)',
                padding: 3,
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: `${currentPct}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #64D2FF, #0A84FF)',
                  boxShadow: '0 0 24px rgba(10,132,255,0.65)',
                }}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
              {kineticWords.map((word, idx) => {
                const wT = DIRECTOR_EASING.exponentialOut(Math.max(0, Math.min(1, (frame - idx * 8) / 18)));
                const blurX = (1 - wT) * 8;
                return (
                  <span
                    key={word}
                    style={{
                      fontSize: 34,
                      fontWeight: 800,
                      letterSpacing: '-0.03em',
                      opacity: wT,
                      transform: `translateX(${(1 - wT) * 32}px)`,
                      filter: blurX > 0.2 ? `blur(${blurX.toFixed(1)}px)` : undefined,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 74 }}>
              {Array.from({ length: 28 }).map((_, i) => {
                const wave = 0.28 + 0.72 * Math.abs(Math.sin(frame * 0.16 + i * 0.45));
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${Math.round(wave * 100)}%`,
                      borderRadius: 99,
                      background: 'rgba(255,255,255,0.88)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
