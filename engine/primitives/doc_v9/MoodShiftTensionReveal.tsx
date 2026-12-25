import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #67 MOOD SHIFT TENSION REVEAL (SATURATION + TRACKING)
// Location: .\engine\primitives\doc_v9\MoodShiftTensionReveal.tsx
// ============================================================================

export interface MoodShiftTensionRevealProps {
  headline?: string;
  tag?: string;
  startFrame?: number;
}

export const MoodShiftTensionReveal: React.FC<MoodShiftTensionRevealProps> = ({
  headline = "OVERSIGHT LOCKED",
  tag = "ACCESS RESTRICTED",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 24));

  const grayscale = p * 92;
  const contrast = 100 + p * 42;
  const tracking = -0.02 + p * 0.14;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          filter: `grayscale(${grayscale.toFixed(1)}%) contrast(${contrast.toFixed(1)}%)`,
          transform: `scale(${1.04 + p * 0.05})`,
        }}
      >
        <Img
          src={getV9AssetSrc("cork_evidence_board_clean_dark")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Img
          src={getV9AssetSrc("red_thread_bokeh_plate")}
          style={{
            ...getV9AssetStyle("red_thread_bokeh_plate", 0.55),
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {/* Crimson Tension Tint */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(160, 14, 24, ${(p * 0.34).toFixed(
            2
          )}) 0%, rgba(6, 7, 10, 0.84) 85%)`,
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 48px" : "0 120px",
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 6,
            backgroundColor: "#FF2A44",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: "0.16em",
            color: "#FFFFFF",
            marginBottom: 24,
            opacity: 0.4 + p * 0.6,
          }}
        >
          {stripBannedDashes(tag)}
        </div>
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: isVertical ? 68 : 96,
            fontWeight: 900,
            color: "#F8F9FB",
            textAlign: "center",
            letterSpacing: `${tracking.toFixed(3)}em`,
            lineHeight: 1.0,
            textShadow: "0 20px 60px rgba(0,0,0,0.92)",
          }}
        >
          {stripBannedDashes(headline)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
