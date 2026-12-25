import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #66 FOUR-COLOR AURORA MESH (LUMINOUS BREATHING ORBS)
// Location: .\engine\primitives\doc_v9\FourColorAuroraMesh.tsx
// ============================================================================

export interface FourColorAuroraMeshProps {
  headline?: string;
  subtitle?: string;
  startFrame?: number;
}

export const FourColorAuroraMesh: React.FC<FourColorAuroraMeshProps> = ({
  headline = "UNIFIED INTELLIGENCE LAYER",
  subtitle = "REAL TIME DATA SYNTHESIS",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 20));
  const t = rel * 0.11;

  const orbs = [
    { x: 20 + Math.sin(t) * 16, y: 24 + Math.cos(t * 0.9) * 14, color: "rgba(230, 46, 45, 0.72)", size: 680 },
    { x: 78 + Math.cos(t * 1.1) * 16, y: 28 + Math.sin(t * 0.8) * 14, color: "rgba(59, 73, 223, 0.74)", size: 720 },
    { x: 30 + Math.cos(t * 0.85) * 18, y: 76 + Math.sin(t * 1.2) * 12, color: "rgba(245, 158, 11, 0.58)", size: 640 },
    { x: 74 + Math.sin(t * 1.25) * 15, y: 72 + Math.cos(t * 0.95) * 14, color: "rgba(6, 182, 212, 0.66)", size: 680 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A12", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.36 }}
      />

      {/* 4 Luminous High-Contrast Drifting Orbs with Heavy 90px Blur */}
      <AbsoluteFill style={{ filter: "blur(90px)" }}>
        {orbs.map((orb, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: orb.size,
              height: orb.size,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              background: `radial-gradient(circle, ${orb.color} 0%, transparent 72%)`,
            }}
          />
        ))}
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: isVertical ? "0 44px" : "0 120px" }}>
        <div
          style={{
            padding: isVertical ? "48px 40px" : "56px 76px",
            borderRadius: 28,
            background: "linear-gradient(145deg, rgba(16, 22, 36, 0.64) 0%, rgba(10, 14, 24, 0.52) 100%)",
            backdropFilter: "blur(26px)",
            border: "1.5px solid rgba(255,255,255,0.32)",
            boxShadow: "inset 0 2px 18px rgba(255,255,255,0.16), 0 36px 96px rgba(0,0,0,0.62)",
            transform: `scale(${0.92 + p * 0.08}) translate3d(0, ${(1 - p) * 24}px, 0)`,
            opacity: p,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#7CEBFF",
              marginBottom: 18,
            }}
          >
            {stripBannedDashes(subtitle)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isVertical ? 64 : 88,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
              textShadow: "0 12px 36px rgba(0,0,0,0.65)",
            }}
          >
            {stripBannedDashes(headline)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
