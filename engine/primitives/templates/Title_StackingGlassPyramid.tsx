import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Title_StackingGlassPyramidProps {
  headline?: string;
  subheadline?: string;
  tiers?: string[];
}

/**
 * Title_StackingGlassPyramid — 9:16 (4.0s = 120 frames)
 * Clean light canvas; bold blue headline above 4 translucent 3D glass
 * pyramid blocks dropping sequentially with spring staggers.
 * Cleared Fonts: Anton, Inter
 * Palette: Swiss Brutalist Light Paper / Apple Liquid Glass
 */
export const Title_StackingGlassPyramid: React.FC<Title_StackingGlassPyramidProps> = ({
  headline = "WE BUILD SYSTEMS",
  subheadline = "MODULAR ARCHITECTURE",
  tiers = ["INTELLIGENCE", "AUTOMATION", "ORCHESTRATION", "FOUNDATION"],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Headline entrance
  const headSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const headTranslateY = interpolate(headSpring, [0, 1], [-40, 0]);
  const headOpacity = interpolate(headSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // 4 Tiers dropping from top to bottom
  const tierWidths = [180, 270, 360, 460];
  const tierColors = [
    "rgba(59, 130, 246, 0.88)",
    "rgba(96, 165, 250, 0.85)",
    "rgba(56, 189, 248, 0.85)",
    "rgba(125, 211, 252, 0.90)",
  ];

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#EEF2F7",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 24px",
      }}
    >
      {/* Top Headline */}
      <div
        style={{
          textAlign: "center",
          marginBottom: 36,
          transform: `translateY(${headTranslateY}px)`,
          opacity: headOpacity,
        }}
      >
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(38px, 8vw, 84px)",
            color: "#1D4ED8",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 1.0,
          }}
        >
          {headline}
        </div>
        {subheadline && (
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "clamp(12px, 2.4vw, 20px)",
              fontWeight: 700,
              color: "#64748B",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginTop: 10,
            }}
          >
            {subheadline}
          </div>
        )}
      </div>

      {/* 4 Stacking Glass Pyramid Tiers */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          width: "100%",
        }}
      >
        {tiers.map((label, i) => {
          // Stagger: top tier drops first or bottom first. From prompt: tiers dropping sequentially from top to stack cleanly
          const delay = (tiers.length - 1 - i) * 6;
          const tierSpring = spring({
            frame: frame - delay,
            fps,
            config: springConfig.snappyOvershoot,
          });
          const translateY = interpolate(tierSpring, [0, 1], [-90, 0]);
          const opacity = interpolate(tierSpring, [0, 0.3], [0, 1], {
            extrapolateRight: "clamp",
          });
          const scale = interpolate(tierSpring, [0, 1], [0.9, 1.0]);

          return (
            <div
              key={i}
              style={{
                width: tierWidths[i] || 300,
                height: 52,
                borderRadius: 8,
                backgroundColor: tierColors[i] || tierColors[0],
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.65)",
                boxShadow: "0 8px 24px rgba(30, 64, 175, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `translateY(${translateY}px) scale(${scale})`,
                opacity,
              }}
            >
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(11px, 2vw, 17px)",
                  letterSpacing: "0.16em",
                  color: "#FFFFFF",
                  textShadow: "0 1px 2px rgba(0,0,0,0.25)",
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

