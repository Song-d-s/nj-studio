import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #65 FEATHERED ANGLE WIPE REVEAL
// Location: .\engine\primitives\doc_v9\FeatheredAngleWipeReveal.tsx
// ============================================================================

export interface FeatheredAngleWipeRevealProps {
  headline?: string;
  kicker?: string;
  startFrame?: number;
}

export const FeatheredAngleWipeReveal: React.FC<FeatheredAngleWipeRevealProps> = ({
  headline = "GLOBAL TELEMETRY LOCK",
  kicker = "CROSS BORDER DATA ROUTING",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));

  const wipeEdge = -20 + p * 145;
  const maskGrad = `linear-gradient(118deg, #000000 ${Math.max(0, wipeEdge - 14)}%, rgba(0,0,0,0) ${Math.min(
    100,
    wipeEdge + 8
  )}%)`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0E14", overflow: "hidden" }}>
      {/* Outgoing Base Layer */}
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
      />

      {/* Incoming Feathered Diagonal Wipe Layer */}
      <AbsoluteFill
        style={{
          maskImage: maskGrad,
          WebkitMaskImage: maskGrad,
        }}
      >
        <Img
          src={getV9AssetSrc("cyber_globe_orbital_dark_plate")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.08 - p * 0.04})`,
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 50%, rgba(6,12,24,0.35) 0%, rgba(5,7,12,0.82) 100%)",
            justifyContent: "center",
            alignItems: "center",
            padding: isVertical ? "0 54px" : "0 140px",
          }}
        >
          <div
            style={{
              padding: "8px 20px",
              borderRadius: 6,
              backgroundColor: "rgba(0, 229, 255, 0.16)",
              border: "1px solid rgba(0, 229, 255, 0.55)",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: "#7CEBFF",
              marginBottom: 22,
            }}
          >
            {stripBannedDashes(kicker)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isVertical ? 76 : 108,
              fontWeight: 900,
              color: "#F6F7F9",
              textAlign: "center",
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textShadow: "0 20px 60px rgba(0,0,0,0.9)",
            }}
          >
            {stripBannedDashes(headline)}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
