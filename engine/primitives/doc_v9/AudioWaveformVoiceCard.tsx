import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #36 AUDIO WAVEFORM VOICE CARD
// Location: .\engine\primitives\doc_v9\AudioWaveformVoiceCard.tsx
// ============================================================================

export interface AudioWaveformVoiceCardProps {
  speaker?: string;
  transcript?: string;
  startFrame?: number;
}

export const AudioWaveformVoiceCard: React.FC<AudioWaveformVoiceCardProps> = ({
  speaker = "PROCUREMENT RECORDING",
  transcript = "We need full visibility across every case file by September.",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const enter = aeExpoOut(Math.min(1, rel / 14));

  const bars = Array.from({ length: 32 }, (_, i) => {
    const h = 16 + Math.abs(Math.sin(rel * 0.32 + i * 0.6)) * 78;
    return h;
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 52px 360px" : "80px 160px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1240,
          padding: isVertical ? "40px 32px" : "48px 56px",
          borderRadius: 24,
          backgroundColor: "rgba(18, 22, 34, 0.88)",
          backdropFilter: "blur(20px)",
          border: "1.5px solid rgba(255,255,255,0.18)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
          display: "flex",
          flexDirection: "column",
          gap: 28,
          opacity: enter,
          transform: `translateY(${((1 - enter) * 24).toFixed(1)}px)`,
        }}
      >
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, letterSpacing: "0.2em", color: "#FF5A2A" }}>
          {stripBannedDashes(speaker)}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 100 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: isVertical ? 14 : 20,
                height: h,
                borderRadius: 6,
                backgroundColor: i % 4 === 0 ? "#FF3B1D" : "#F5B82E",
                boxShadow: "0 0 12px rgba(255, 59, 29, 0.35)",
              }}
            />
          ))}
        </div>

        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 800,
            fontSize: isVertical ? 34 : 42,
            lineHeight: 1.22,
            color: "#F5F7FA",
          }}
        >
          “{stripBannedDashes(transcript)}”
        </div>
      </div>
    </AbsoluteFill>
  );
};
