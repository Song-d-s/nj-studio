import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #50 ANIMATED DONUT MARKET SHARE
// Location: .\engine\primitives\doc_v9\AnimatedDonutMarketShare.tsx
// ============================================================================

export interface DonutSegment {
  label: string;
  pct: number; // 0-100
  color: string;
}

export interface AnimatedDonutMarketShareProps {
  centerFigure?: string;
  centerLabel?: string;
  theme?: "claude_light" | "obsidian_dark";
  segments?: DonutSegment[];
  startFrame?: number;
}

export const AnimatedDonutMarketShare: React.FC<AnimatedDonutMarketShareProps> = ({
  centerFigure = "68%",
  centerLabel = "SOLE SOURCE",
  theme = "claude_light",
  segments = [
    { label: "ONTOLOGY", pct: 68, color: "#D97757" },
    { label: "LEGACY", pct: 22, color: "#3A4E6C" },
    { label: "OTHER", pct: 10, color: "#9C9488" },
  ],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));
  const isLight = theme === "claude_light";

  const radius = 155;
  const circ = 2 * Math.PI * radius;
  let accumPct = 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#07090F",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc(isLight ? "claude_warm_alabaster_editorial_canvas" : "aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 48 : 96,
        }}
      >
        <div style={{ position: "relative", width: 400, height: 400, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width="400" height="400" viewBox="0 0 400 400" style={{ transform: "rotate(-90deg)" }}>
            {segments.map((seg, idx) => {
              const segLen = (seg.pct / 100) * circ * p;
              const offset = -(accumPct / 100) * circ * p;
              accumPct += seg.pct;
              return (
                <circle
                  key={idx}
                  cx="200"
                  cy="200"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="44"
                  strokeDasharray={`${segLen} ${circ}`}
                  strokeDashoffset={offset}
                />
              );
            })}
          </svg>
          <div style={{ position: "absolute", textAlign: "center" }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 64, color: isLight ? "#181715" : "#FFFFFF" }}>
              {stripBannedDashes(centerFigure)}
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 15, color: isLight ? "#6E675E" : "#9BA6B8", letterSpacing: "0.14em" }}>
              {stripBannedDashes(centerLabel)}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {segments.map((seg, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 18, height: 18, borderRadius: 4, backgroundColor: seg.color }} />
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 28, color: isLight ? "#181715" : "#F5F7FA" }}>
                {stripBannedDashes(seg.label)}
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 24, color: seg.color }}>
                {seg.pct}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
