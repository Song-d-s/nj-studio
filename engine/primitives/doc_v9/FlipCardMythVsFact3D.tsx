import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #51 FLIP CARD MYTH VS FACT 3D (BEVELED DOSSIER SLAB)
// Location: .\engine\primitives\doc_v9\FlipCardMythVsFact3D.tsx
// ============================================================================

export interface FlipCardMythVsFact3DProps {
  frontTag?: string;
  frontText?: string;
  backTag?: string;
  backText?: string;
  startFrame?: number;
}

export const FlipCardMythVsFact3D: React.FC<FlipCardMythVsFact3DProps> = ({
  frontTag = "THE CLAIM",
  frontText = "STANDARD SOFTWARE UPGRADE",
  backTag = "THE FILING",
  backText = "$29.9M SOLE SOURCE ONTOLOGY",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const flipP = aeHeavySnap(Math.max(0, Math.min(1, (rel - 8) / 14)));
  const rotY = flipP * 180;
  const showBack = rotY >= 90;
  const sheenX = -180 + flipP * 1240;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        justifyContent: "center",
        alignItems: "center",
        perspective: 1400,
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
      />
      <Img
        src={getV9AssetSrc("golden_bokeh_dust_motes_screen")}
        style={{ ...getV9AssetStyle("golden_bokeh_dust_motes_screen", 0.36), position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Cast drop shadow underneath slab */}
      <div
        style={{
          position: "absolute",
          width: isVertical ? 760 : 940,
          height: 90,
          bottom: isVertical ? 480 : 190,
          borderRadius: "50%",
          backgroundColor: "rgba(0, 0, 0, 0.72)",
          filter: "blur(28px)",
        }}
      />

      <div
        style={{
          position: "relative",
          width: isVertical ? 840 : 1040,
          height: isVertical ? 480 : 450,
          borderRadius: 26,
          background: showBack
            ? "linear-gradient(145deg, rgba(34, 22, 24, 0.92), rgba(16, 12, 16, 0.96))"
            : "linear-gradient(145deg, rgba(24, 29, 42, 0.9), rgba(12, 15, 24, 0.95))",
          backdropFilter: "blur(22px)",
          borderTop: "2.5px solid rgba(255,255,255,0.48)",
          borderLeft: "1.5px solid rgba(255,255,255,0.22)",
          borderRight: "1.5px solid rgba(255,255,255,0.22)",
          borderBottom: `4px solid ${showBack ? "#FF3B1D" : "#F5B82E"}`,
          boxShadow: showBack
            ? "0 38px 96px rgba(255,59,29,0.28)"
            : "0 38px 96px rgba(0,0,0,0.8)",
          transform: `rotateY(${rotY.toFixed(1)}deg)`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: 48,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            transform: showBack ? "scaleX(-1)" : "none",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: "0.22em",
              color: showBack ? "#FF5A2A" : "#F5B82E",
              marginBottom: 18,
            }}
          >
            {stripBannedDashes(showBack ? backTag : frontTag)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 46 : 58,
              lineHeight: 1.08,
              color: "#FAF6EE",
            }}
          >
            {stripBannedDashes(showBack ? backText : frontText)}
          </div>
        </div>

        {/* Diagonal specular light sweep */}
        <div
          style={{
            position: "absolute",
            top: -80,
            bottom: -80,
            left: sheenX,
            width: 140,
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)",
            transform: "rotate(22deg)",
            pointerEvents: "none",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
