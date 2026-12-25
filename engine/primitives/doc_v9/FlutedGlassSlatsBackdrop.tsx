import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 1. FlutedGlassSlatsBackdrop.tsx
// ============================================================================

export interface FlutedGlassSlatsBackdropProps {
  headline?: string;
  sublabel?: string;
  startFrame?: number;
}

export const FlutedGlassSlatsBackdrop: React.FC<FlutedGlassSlatsBackdropProps> = ({
  headline = "PRECISION REEDED REVEAL",
  sublabel = "REAPER V6 DARK GOLD",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 25));
  const spotX = 30 + p * 40;
  const spotY = 20 + p * 30;

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B", overflow: "hidden" }}>
      {/* Keyframed warm amber / red radial spotlight behind glass slats */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${spotX}% ${spotY}%, rgba(245,184,46,0.18) 0%, rgba(220,50,30,0.12) 35%, rgba(7,8,11,0.95) 80%)`,
        }}
      />

      {/* 14 vertical frosted/fluted glass louver columns */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          pointerEvents: "none",
        }}
      >
        {Array.from({ length: 14 }, (_, i) => {
          const louverProgress = aeHeavySnap(Math.max(0, Math.min(1, (rel - i * 1.5) / 20)));
          const opacity = 0.2 + louverProgress * 0.8;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: "100%",
                backdropFilter: "blur(18px)",
                background:
                  "linear-gradient(90deg, rgba(245,184,46,0.12) 0%, rgba(20,22,28,0.45) 50%, rgba(255,255,255,0.08) 100%)",
                borderRight: "1px solid rgba(245,184,46,0.15)",
                boxShadow: "inset 1px 0 0 rgba(255,255,255,0.2)",
                opacity,
                transform: `scaleY(${louverProgress})`,
                transformOrigin: "center",
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Hero Text Content Layer */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 52px" : "0 120px",
        }}
      >
        <div style={{ textAlign: "center", transform: `translateY(${(15 * (1 - p)).toFixed(1)}px)` }}>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 16,
              letterSpacing: "0.28em",
              color: "#F5B82E",
              marginBottom: 16,
              textTransform: "uppercase",
            }}
          >
            {stripBannedDashes(sublabel)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 68 : 102,
              lineHeight: 0.96,
              color: "#FFFFFF",
              textShadow: "0 16px 50px rgba(0,0,0,0.8)",
            }}
          >
            {stripBannedDashes(headline)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
