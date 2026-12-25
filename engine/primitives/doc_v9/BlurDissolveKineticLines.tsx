import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.7 — #61 BLUR DISSOLVE KINETIC LINES
// Location: .\engine\primitives\doc_v9\BlurDissolveKineticLines.tsx
// ============================================================================

export interface BlurDissolveKineticLinesProps {
  lines?: string[];
  theme?: "obsidian_dark" | "claude_light";
  accentColor?: string;
  startFrame?: number;
}

export const BlurDissolveKineticLines: React.FC<BlurDissolveKineticLinesProps> = ({
  lines = [
    "NO COMPETING BIDS.",
    "NO PUBLIC REVIEW.",
    "JUST ONE SIGNATURE.",
  ],
  theme = "obsidian_dark",
  accentColor = "#FF3B1D",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const isLight = theme === "claude_light";
  const exitStart = Math.max(20, durationInFrames - 12);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#07090E",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 56px 360px" : "80px 160px",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc(isLight ? "claude_warm_alabaster_editorial_canvas" : "aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />

      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: isVertical ? 22 : 26 }}>
        {lines.map((line, idx) => {
          const enterP = aeExpoOut(Math.max(0, Math.min(1, (rel - idx * 5) / 14)));
          const exitP = rel > exitStart ? aeExpoOut(Math.min(1, (rel - exitStart) / 10)) : 0;
          const vis = enterP * (1 - exitP);
          const blurPx = (1 - enterP) * 18 + exitP * 18;
          const shiftX = interpolate(enterP, [0, 1], [-48, 0]) + exitP * 48;
          const isLast = idx === lines.length - 1;

          return (
            <div
              key={idx}
              style={{
                fontFamily: isLight ? "'Playfair Display', Georgia, serif" : "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 54 : 74,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                textAlign: "center",
                color: isLast ? accentColor : isLight ? "#181715" : "#F6F7F9",
                opacity: vis,
                filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                transform: `translate3d(${shiftX.toFixed(1)}px, 0, 0)`,
              }}
            >
              {stripBannedDashes(line)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
