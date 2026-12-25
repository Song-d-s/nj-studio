import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { zoomBlur } from "@remotion/effects/zoom-blur";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — COUNTDOWN RANK SLAM (LIST LOOT 18-FRAME RANK TRANSITION)
// Location: .\engine\primitives\doc_v9\CountdownRankSlam.tsx
// ============================================================================

export const COUNTDOWN_ZOOM_BLUR_PRESET = [
  zoomBlur({ amount: 0.45 }),
];

export interface CountdownRankSlamProps {
  rankLabel?: string;
  title: string;
  accentColor?: string;
  startFrame?: number;
}

export const CountdownRankSlam: React.FC<CountdownRankSlamProps> = ({
  rankLabel = "#1",
  title,
  accentColor = "#FF3B1D",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  // Punchy 18-frame overshoot + radial zoomBlur whip-in
  const slamP = aeSnap(Math.min(1, rel / 12));
  const titleP = aeSnap(Math.max(0, Math.min(1, (rel - 6) / 12)));
  const overshootScale = interpolate(rel, [0, 7, 13, 18], [2.4, 0.92, 1.04, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blurStrength = Math.max(0, interpolate(rel, [0, 10], [0.45, 0], { extrapolateRight: "clamp" }));
  const flashAlpha = interpolate(rel, [0, 3, 12], [0.75, 0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Radial Vermilion / Gold Accent Flash */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, ${accentColor} 0%, rgba(245, 184, 46, 0.45) 35%, transparent 72%)`,
          opacity: flashAlpha,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 64px 360px" : "80px 120px",
          filter: blurStrength > 0.01 ? `blur(${(blurStrength * 26).toFixed(1)}px)` : undefined,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              fontFamily: "'Anton', 'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 220 : 260,
              lineHeight: 0.88,
              color: accentColor,
              textShadow: `0 0 64px ${accentColor}88, 0 20px 50px rgba(0,0,0,0.8)`,
              transform: `scale(${overshootScale.toFixed(4)})`,
              opacity: Math.min(1, slamP * 1.4),
            }}
          >
            {stripBannedDashes(rankLabel)}
          </div>

          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 50 : 64,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#F5F7FA",
              maxWidth: isVertical ? 880 : 1240,
              opacity: titleP,
              transform: `translateY(${((1 - titleP) * 28).toFixed(1)}px)`,
            }}
          >
            {stripBannedDashes(title)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
