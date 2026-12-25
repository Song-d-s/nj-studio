import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AGENCY_CARD_SHADOW,
  AGENCY_CARD_TOP_RIM,
  AGENCY_SPOTLIGHT_GRADIENT,
  motivatedDriftScale,
  studioSnap,
} from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";
import type { AudioPeakSample } from "../ui_choreography/VelocityRampVideo";

export interface UI_AudioWaveformScrubberProps {
  title?: string;
  trackLabel?: string;
  audioPeaks?: AudioPeakSample[];
  barCount?: number;
  stylePack?: StylePackId;
}

/**
 * UI_AudioWaveformScrubber — NJ Studio OS v6.6.1
 * Matte smoked-glass waveform console driven directly by extract_audio_peaks.py (`audioPeaks`),
 * featuring a glowing real-time playhead needle, trailing wake glow, 1px specular rim light,
 * multi-layer cinema shadow, and continuous 0.4%/s camera drift.
 */
export const UI_AudioWaveformScrubber: React.FC<UI_AudioWaveformScrubberProps> = ({
  title = "SIGNAL INTERCEPT // PEAK MONITOR",
  trackLabel = "AUDIO STREAM • 48kHz EBU R128",
  audioPeaks,
  barCount = 42,
  stylePack = "ZeroDayHackerTerminal",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterP = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });
  const driftScale = motivatedDriftScale(frame, fps, 1.0);
  const playheadProgress = Math.max(0, Math.min(1, frame / Math.max(1, durationInFrames - 1)));

  const currentPeak =
    audioPeaks && audioPeaks.length > 0
      ? audioPeaks[Math.min(audioPeaks.length - 1, Math.max(0, frame))]
      : undefined;
  const activeRms = currentPeak?.rms ?? 0.52 + 0.32 * Math.abs(Math.sin(frame * 0.22));
  const timeSec = (frame / Math.max(1, fps)).toFixed(2);

  // Sample bar heights smoothly around current frame from audioPeaks
  const bars = Array.from({ length: barCount }, (_, idx) => {
    if (audioPeaks && audioPeaks.length > 0) {
      const sampleIdx = Math.min(
        audioPeaks.length - 1,
        Math.floor((idx / Math.max(1, barCount - 1)) * (audioPeaks.length - 1))
      );
      const s = audioPeaks[sampleIdx];
      const val = (s.rms ?? 0.35) * 0.7 + (s.bass ?? 0.35) * 0.3;
      // Add live pulse near playhead
      const dist = Math.abs(idx / Math.max(1, barCount - 1) - playheadProgress);
      const localBoost = dist < 0.08 ? (1 - dist / 0.08) * activeRms * 0.35 : 0;
      return Math.max(0.14, Math.min(1, val + localBoost));
    }
    const harmonic =
      0.35 +
      0.4 * Math.abs(Math.sin(idx * 0.45 + frame * 0.14)) +
      0.2 * Math.cos(idx * 0.9 - frame * 0.09);
    return Math.max(0.14, Math.min(1, harmonic));
  });

  return (
    <div
      style={{
        width: "100%",
        padding: "28px 56px",
        boxSizing: "border-box",
        transform: `translate3d(0, ${interpolate(enterP, [0, 1], [26, 0]).toFixed(2)}px, 0) scale(${driftScale.toFixed(4)})`,
        opacity: enterP,
        willChange: "transform, opacity",
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 22,
          padding: "30px 32px",
          background: `${AGENCY_SPOTLIGHT_GRADIENT}, linear-gradient(180deg, rgba(22, 27, 38, 0.92) 0%, rgba(9, 12, 18, 0.97) 100%)`,
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderTop: AGENCY_CARD_TOP_RIM,
          boxShadow: `${AGENCY_CARD_SHADOW}, inset 0 1px 0 rgba(255,255,255,0.08)`,
          overflow: "hidden",
        }}
      >
        {/* Top Metadata Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 22,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: pack.palette.accentPrimary,
                marginBottom: 4,
              }}
            >
              {title}
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: pack.palette.muted }}>
              {trackLabel}
            </div>
          </div>

          <div
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              backgroundColor: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              fontSize: 16,
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            {timeSec}s
          </div>
        </div>

        {/* Audio Waveform Bars + Glowing Playhead Trail */}
        <div
          style={{
            position: "relative",
            height: 170,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            padding: "0 4px",
          }}
        >
          {/* Glowing Trailing Wake */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 12,
              bottom: 12,
              width: `${(playheadProgress * 100).toFixed(2)}%`,
              background: `linear-gradient(90deg, transparent 55%, ${pack.palette.accentPrimary}28 100%)`,
              pointerEvents: "none",
              zIndex: 1,
            }}
          />

          {bars.map((normH, idx) => {
            const barPos = idx / Math.max(1, barCount - 1);
            const passed = barPos <= playheadProgress;
            const pxH = Math.max(18, Math.round(normH * 144));
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: pxH,
                  borderRadius: 999,
                  background: passed
                    ? `linear-gradient(180deg, ${pack.palette.accentPrimary}, ${pack.palette.accentSecondary})`
                    : "rgba(255,255,255,0.20)",
                  boxShadow: passed ? `0 0 10px ${pack.palette.accentPrimary}88` : "none",
                  zIndex: 2,
                }}
              />
            );
          })}

          {/* Glowing Playhead Needle */}
          <div
            style={{
              position: "absolute",
              left: `${(playheadProgress * 100).toFixed(2)}%`,
              top: 4,
              bottom: 4,
              width: 3,
              backgroundColor: "#FFFFFF",
              boxShadow: `0 0 14px ${pack.palette.accentPrimary}, 0 0 28px ${pack.palette.accentPrimary}`,
              borderRadius: 2,
              zIndex: 5,
            }}
          />
        </div>
      </div>
    </div>
  );
};
