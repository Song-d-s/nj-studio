import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #55 KEYNOTE METRIC GRID 2X2 (UNIFORM FROSTED GLASS)
// Location: .\engine\primitives\doc_v9\KeynoteMetricGrid2x2.tsx
// ============================================================================

export interface KeynoteMetricItem {
  value: string;
  label: string;
  accent?: string;
}

export interface KeynoteMetricGrid2x2Props {
  metrics?: [KeynoteMetricItem, KeynoteMetricItem, KeynoteMetricItem, KeynoteMetricItem];
  startFrame?: number;
}

const DEFAULT_METRICS: [KeynoteMetricItem, KeynoteMetricItem, KeynoteMetricItem, KeynoteMetricItem] = [
  { value: "$29.9M", label: "INITIAL AWARD", accent: "#FF3B1D" },
  { value: "0", label: "COMPETING BIDS", accent: "#F5B82E" },
  { value: "150 DAYS", label: "PROTOTYPE TARGET", accent: "#00E5FF" },
  { value: "SEP 2027", label: "FOLLOW ON HORIZON", accent: "#FF3B1D" },
];

export const KeynoteMetricGrid2x2: React.FC<KeynoteMetricGrid2x2Props> = ({
  metrics = DEFAULT_METRICS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 48px 360px" : "80px 140px",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc("minimalist_glass_pedestal_stage")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />
      <Img
        src={getV9AssetSrc("halftone_dot_matrix_overlay")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.12, mixBlendMode: "screen" }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 1420,
          display: "grid",
          gridTemplateColumns: isVertical ? "1fr" : "repeat(2, 1fr)",
          gap: 24,
        }}
      >
        {metrics.map((m, idx) => {
          const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 3) / 11)));
          const accent = m.accent ?? "#FF3B1D";
          return (
            <div
              key={idx}
              style={{
                padding: isVertical ? "34px 30px" : "44px 48px",
                borderRadius: 22,
                backgroundColor: "rgba(16, 22, 34, 0.78)",
                backdropFilter: "blur(20px)",
                borderTop: "1.5px solid rgba(255,255,255,0.42)",
                borderLeft: "1.5px solid rgba(255,255,255,0.22)",
                borderRight: "1px solid rgba(255,255,255,0.12)",
                borderBottom: `3px solid ${accent}`,
                boxShadow: "0 24px 60px rgba(0,0,0,0.68)",
                transform: `translateY(${((1 - p) * 28).toFixed(1)}px) scale(${(0.88 + 0.12 * p).toFixed(4)})`,
                opacity: p,
              }}
            >
              <div style={{ width: 48, height: 4, borderRadius: 999, backgroundColor: accent, boxShadow: `0 0 14px ${accent}`, marginBottom: 18 }} />
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 60 : 76, lineHeight: 0.95, color: "#FFFFFF" }}>
                {stripBannedDashes(m.value)}
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, letterSpacing: "0.18em", color: accent, marginTop: 14 }}>
                {stripBannedDashes(m.label)}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
