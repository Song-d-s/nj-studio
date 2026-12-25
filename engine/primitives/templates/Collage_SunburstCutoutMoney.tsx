import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Collage_SunburstCutoutMoneyProps {
  moneyStat?: string;
  wordSlam?: string;
  subheadline?: string;
  startFrame?: number;
}

/**
 * Collage_SunburstCutoutMoney — 9:16 (4.0s = 120 frames)
 * Rotating crimson/cream sunburst rays + cutout silhouette figure + fanning currency
 * banner + punchy word-by-word slams.
 * Cleared Fonts: Anton, JetBrains Mono
 * Palette: Brutalist Paper Collage / Retro Halftone & Paper
 */
export const Collage_SunburstCutoutMoney: React.FC<Collage_SunburstCutoutMoneyProps> = ({
  moneyStat = "$26,300,000,000",
  wordSlam = "PROFIT",
  subheadline = "PRIMARY MONOPOLY PAYOUT",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const relFrame = Math.max(0, frame - startFrame);

  // Sunburst ray continuous rotation
  const spinAngle = (relFrame * 0.7) % 360;

  // Money badge entrance
  const badgeSpring = spring({
    frame: relFrame,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const badgeScale = interpolate(badgeSpring, [0, 1], [0.5, 1.0]);

  // Word slam at relative frame 15
  const slamSpring = spring({
    frame: relFrame - 15,
    fps,
    config: springConfig.impact,
  });
  const slamScale = interpolate(slamSpring, [0, 1], [1.8, 1.0]);
  const slamOpacity = interpolate(slamSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Rotating Sunburst Rays (100% Full-Bleed across 1080×1920 canvas) */}
      <div
        style={{
          position: "absolute",
          width: 3000,
          height: 3000,
          top: "50%",
          left: "50%",
          background:
            "repeating-conic-gradient(#C1121F 0deg 15deg, #EDE8DC 15deg 30deg)",
          transform: `translate(-50%, -50%) rotate(${spinAngle}deg)`,
          opacity: 0.98,
        }}
      />

      {/* Dark Center Scrim / Vignette for Text Contrast */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,0,0,0.65) 0%, transparent 75%)",
          filter: "blur(40px)",
        }}
      />

      {/* Content Center */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          padding: "0 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Money Banner Badge */}
        <div
          style={{
            transform: `scale(${badgeScale}) rotate(-6deg)`,
            backgroundColor: "#D4AF37",
            color: "#060709",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 800,
            fontSize: "clamp(24px, 5.5vw, 44px)",
            padding: "14px 38px",
            borderRadius: 10,
            boxShadow: "0 18px 48px rgba(0, 0, 0, 0.65)",
            marginBottom: 24,
            letterSpacing: "0.04em",
          }}
        >
          {moneyStat}
        </div>

        {/* Word Slam Headline */}
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(96px, 24vw, 210px)",
            color: "#FFFFFF",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 0.9,
            transform: `scale(${slamScale})`,
            opacity: slamOpacity,
            textShadow: "0 8px 0 #000000, 0 20px 48px rgba(0,0,0,0.85)",
          }}
        >
          {wordSlam}
        </div>

        {/* Subheadline Tag */}
        {subheadline && (
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "clamp(16px, 3.6vw, 26px)",
              color: "#111214",
              backgroundColor: "#EDE8DC",
              padding: "8px 24px",
              borderRadius: 6,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginTop: 20,
              boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
            }}
          >
            {subheadline}
          </div>
        )}
      </div>
    </div>
  );
};
