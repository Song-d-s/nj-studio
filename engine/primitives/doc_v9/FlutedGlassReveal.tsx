import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #60 FLUTED GLASS REVEAL (A24 / APPLE REEDED GLASS)
// Location: .\engine\primitives\doc_v9\FlutedGlassReveal.tsx
// ============================================================================

export interface FlutedGlassRevealProps {
  headline?: string;
  sublabel?: string;
  startFrame?: number;
}

export const FlutedGlassReveal: React.FC<FlutedGlassRevealProps> = ({
  headline = "THE HIDDEN LAYER",
  sublabel = "REVEALED ON RECORD",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));
  const glassSlideX = p * 105;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("dark_server_corridor_plate")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${(1.08 - 0.06 * p).toFixed(4)})`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 52px" : "0 120px",
          background: "radial-gradient(circle at center, rgba(6,8,14,0.35), rgba(4,6,10,0.78))",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 18, letterSpacing: "0.24em", color: "#FF5A2A", marginBottom: 16 }}>
            {stripBannedDashes(sublabel)}
          </div>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 74 : 108, lineHeight: 0.96, color: "#FFFFFF", textShadow: "0 20px 60px rgba(0,0,0,0.85)" }}>
            {stripBannedDashes(headline)}
          </div>
        </div>
      </AbsoluteFill>

      {/* Vertical Translucent Reeded / Fluted Glass Ribs Sliding Across */}
      <AbsoluteFill
        style={{
          transform: `translateX(${glassSlideX.toFixed(2)}%)`,
          display: "flex",
          flexDirection: "row",
          pointerEvents: "none",
        }}
      >
        {Array.from({ length: 18 }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: "100%",
              backdropFilter: "blur(16px)",
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(18,22,34,0.28) 45%, rgba(255,255,255,0.06) 100%)",
              borderRight: "1px solid rgba(255,255,255,0.16)",
            }}
          />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
