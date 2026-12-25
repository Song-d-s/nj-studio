import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #72 METALLIC LIGHT SWEEP TITLE (CHROME + WHITE-GOLD BEAM)
// Location: .\engine\primitives\doc_v9\MetallicLightSweepTitle.tsx
// ============================================================================

export interface MetallicLightSweepTitleProps {
  headline?: string;
  kicker?: string;
  startFrame?: number;
}

export const MetallicLightSweepTitle: React.FC<MetallicLightSweepTitleProps> = ({
  headline = "PROJECT GOTHAM",
  kicker = "CLASSIFIED ARCHITECTURE",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 26));
  const camScale = 1 + p * 0.08;
  const sweepPos = -24 + p * 148;
  const cleanTitle = stripBannedDashes(headline);
  const fontSize = isVertical ? 76 : 114;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A10", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.78,
          transform: `scale(${(1.02 + p * 0.06).toFixed(4)})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(28,36,54,0.32) 0%, rgba(5,7,12,0.88) 100%)",
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 44px" : "0 110px",
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: "0.20em",
            color: "#D8C690",
            marginBottom: 20,
            textShadow: "0 0 18px rgba(255,215,130,0.45)",
          }}
        >
          {stripBannedDashes(kicker)}
        </div>

        <div style={{ position: "relative" }}>
          {/* 3D Extruded Dark Drop Bevel */}
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textAlign: "center",
              color: "#1B2230",
              textShadow:
                "0 2px 0 #1A202E, 0 4px 0 #131824, 0 6px 0 #0D111A, 0 8px 0 #080A10, 0 28px 64px rgba(0,0,0,0.95)",
            }}
          >
            {cleanTitle}
          </div>

          {/* Brushed-Silver Chrome Base Fill */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textAlign: "center",
              backgroundImage:
                "linear-gradient(180deg, #FFFFFF 0%, #D9E2F0 28%, #7B889E 54%, #E6EEF9 76%, #94A3B8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {cleanTitle}
          </div>

          {/* Blinding White-Gold Specular Beam + Multi-Pass Deep Glow Halo */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textAlign: "center",
              backgroundImage: `linear-gradient(112deg, transparent ${Math.max(
                0,
                sweepPos - 14
              )}%, rgba(255,244,214,0.92) ${Math.max(0, sweepPos - 3)}%, #FFFFFF ${sweepPos}%, rgba(255,220,140,0.9) ${Math.min(
                100,
                sweepPos + 3
              )}%, transparent ${Math.min(100, sweepPos + 14)}%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter:
                "drop-shadow(0 0 18px rgba(255,232,175,0.62)) drop-shadow(0 0 44px rgba(255,205,110,0.36))",
            }}
          >
            {cleanTitle}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
