import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { barrelDistortion } from "@remotion/effects/barrel-distortion";
import { chromaticAberration } from "@remotion/effects/chromatic-aberration";
import { glow } from "@remotion/effects/glow";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";

// ============================================================================
// NJ STUDIO OS v9.0 — CURVED CRT STAGE (SURVEILLANCE & TELEMETRY MONITOR)
// Location: .\engine\primitives\doc_v9\CurvedCRTStage.tsx
// ============================================================================

export const CRT_EFFECTS_PRESET = [
  barrelDistortion({ amount: 0.16 }),
  chromaticAberration({ amount: 0.14 }),
  glow({ radius: 14, intensity: 0.45 }),
];

export interface CurvedCRTStageProps {
  children: React.ReactNode;
  phosphorTint?: string;
  scanlineOpacity?: number;
  curvatureScale?: number;
}

export const CurvedCRTStage: React.FC<CurvedCRTStageProps> = ({
  children,
  phosphorTint = "rgba(0, 229, 255, 0.08)",
  scanlineOpacity = 0.65,
  curvatureScale = 1.03,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06080C", overflow: "hidden" }}>
      {/* Curved phosphor monitor content */}
      <AbsoluteFill
        style={{
          transform: `scale(${curvatureScale})`,
          borderRadius: 42,
          overflow: "hidden",
          boxShadow: "inset 0 0 80px rgba(0, 229, 255, 0.18)",
        }}
      >
        {children}

        {/* Subtle Phosphor Glow Tint */}
        <AbsoluteFill
          style={{
            backgroundColor: phosphorTint,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>

      {/* 1080p CRT Scanlines & Optical Corner Falloff Overlay */}
      <AbsoluteFill style={getV9AssetStyle("crt_scanlines_vignette_overlay", scanlineOpacity)}>
        <Img
          src={getV9AssetSrc("crt_scanlines_vignette_overlay")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
