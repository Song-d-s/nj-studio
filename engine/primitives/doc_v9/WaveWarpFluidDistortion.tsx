import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #70 WAVE WARP FLUID DISTORTION (RGB CHROMATIC + SCANLINE)
// Location: .\engine\primitives\doc_v9\WaveWarpFluidDistortion.tsx
// ============================================================================

export interface WaveWarpFluidDistortionProps {
  headline?: string;
  subline?: string;
  startFrame?: number;
}

export const WaveWarpFluidDistortion: React.FC<WaveWarpFluidDistortionProps> = ({
  headline = "MEMORY CORRUPTION",
  subline = "BUFFER DRIFT DETECTED",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 20));

  const freqX = 0.014 + Math.sin(rel * 0.16) * 0.005;
  const freqY = 0.026 + Math.cos(rel * 0.14) * 0.006;
  const scale = 16 + Math.sin(rel * 0.22) * 10;
  const shimmerY = ((rel * 6) % 120) - 10;
  const cleanHeadline = stripBannedDashes(headline);
  const fontSize = isVertical ? 72 : 104;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A10", overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="njWaveWarp">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={`${freqX.toFixed(4)} ${freqY.toFixed(4)}`}
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale.toFixed(1)} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ filter: "url(#njWaveWarp)", transform: "scale(1.06)" }}>
        <Img
          src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.88 }}
        />
      </AbsoluteFill>

      {/* Glowing Cyber Scanline Shimmer */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(124,235,255,0.08) 0px, rgba(124,235,255,0.08) 2px, transparent 2px, transparent 6px)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, transparent ${Math.max(
            0,
            shimmerY - 12
          )}%, rgba(0,229,255,0.16) ${shimmerY}%, transparent ${Math.min(100, shimmerY + 12)}%)`,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(10,14,24,0.28) 0%, rgba(5,7,12,0.84) 100%)",
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 48px" : "0 120px",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#7CEBFF",
            marginBottom: 18,
            opacity: p,
            textShadow: "0 0 16px rgba(0,229,255,0.65)",
          }}
        >
          {stripBannedDashes(subline)}
        </div>

        <div style={{ position: "relative", filter: "url(#njWaveWarp)" }}>
          {/* Red Chromatic Channel (+3px) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              color: "#FF2A44",
              textAlign: "center",
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              transform: "translate3d(3px, 0, 0)",
              mixBlendMode: "screen",
              opacity: 0.85,
            }}
          >
            {cleanHeadline}
          </div>

          {/* Cyan Chromatic Channel (-3px) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              color: "#00E5FF",
              textAlign: "center",
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              transform: "translate3d(-3px, 0, 0)",
              mixBlendMode: "screen",
              opacity: 0.85,
            }}
          >
            {cleanHeadline}
          </div>

          {/* Main Bone-White Core + Deep Glow Bloom */}
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize,
              fontWeight: 900,
              color: "#F6F7F9",
              textAlign: "center",
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textShadow:
                "0 0 22px rgba(0,229,255,0.48), 0 0 56px rgba(255,42,68,0.34), 0 20px 60px rgba(0,0,0,0.92)",
            }}
          >
            {cleanHeadline}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
