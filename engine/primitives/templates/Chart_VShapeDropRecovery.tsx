import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { springConfig } from "../curves";

export interface Chart_VShapeDropRecoveryProps {
  headline?: string;
  lowNodeLabel?: string;
  highNodeLabel?: string;
  subheadline?: string;
  startFrame?: number;
}

/**
 * Chart_VShapeDropRecovery — 9:16 (4.0s = 120 frames)
 * Minimalist dark line chart plunges sharply to a crimson low node,
 * rebounds steeply to a gold peak, then reveals centered status emblem.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Obsidian & Gold / Cyber HUD & Radar
 */
export const Chart_VShapeDropRecovery: React.FC<Chart_VShapeDropRecoveryProps> = ({
  headline = "14H OUTAGE → AGGRESSIVE REBOUND",
  lowNodeLabel = "-84% CRASH",
  highNodeLabel = "+240% ALL-TIME HIGH",
  subheadline = "PRIMARY SYSTEM RESILIENCE",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const relFrame = Math.max(0, frame - startFrame);

  // V-Shape path: M 30 50 L 180 230 L 340 35
  const d = "M 30 50 L 180 230 L 340 35";

  // Evolve path progress
  const pathSpring = spring({
    frame: relFrame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const progress = interpolate(pathSpring, [0, 1], [0, 1]);
  const evolved = evolvePath(progress, d);

  // Low node reveal around relative frame 15
  const lowNodeSpring = spring({
    frame: relFrame - 15,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const lowNodeScale = interpolate(lowNodeSpring, [0, 1], [0, 1]);

  // High node reveal around relative frame 30
  const highNodeSpring = spring({
    frame: relFrame - 30,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const highNodeScale = interpolate(highNodeSpring, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(circle at 50% 45%, #10233e 0%, #091322 55%, #05080f 100%)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px 24px",
      }}
    >
      {/* Background Cyber Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.08) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          pointerEvents: "none",
          opacity: 0.85,
        }}
      />
      {/* Header */}
      <div style={{ textAlign: "center", padding: "0 24px" }}>
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(15px, 3.2vw, 22px)",
            color: "#38BDF8",
            letterSpacing: "0.20em",
            textTransform: "uppercase",
            fontWeight: 800,
          }}
        >
          {subheadline}
        </div>
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(36px, 7.5vw, 68px)",
            color: "#FFFFFF",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            lineHeight: 1.0,
            marginTop: 10,
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          }}
        >
          {headline}
        </div>
      </div>

      {/* SVG V-Curve Area (Scaled 2.2× for mobile 9:16 readability) */}
      <div style={{ position: "relative", width: "100%", height: 700 }}>
        <svg
          viewBox="0 0 380 270"
          style={{ width: "100%", height: "100%", overflow: "visible" }}
        >
          <defs>
            <filter id="glow-v" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="v-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.30" />
              <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#05080f" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Reference baseline */}
          <line
            x1="20"
            y1="50"
            x2="360"
            y2="50"
            stroke="rgba(255,255,255,0.18)"
            strokeDasharray="8 8"
            strokeWidth="2.5"
          />

          {/* Area fill under curve */}
          <path
            d="M 30 50 L 180 230 L 340 35 L 340 260 L 30 260 Z"
            fill="url(#v-fill)"
            opacity={progress}
          />

          {/* V-Path (Scaled stroke to 7.5px) */}
          <path
            d={d}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={7.5}
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow-v)"
          />

          {/* Low Node Marker (Crash) */}
          {relFrame >= 15 && (
            <g transform={`translate(180, 230) scale(${lowNodeScale}) translate(-180, -230)`}>
              <circle cx="180" cy="230" r="14" fill="#E63946" filter="url(#glow-v)" />
              <circle cx="180" cy="230" r="26" fill="none" stroke="#E63946" strokeWidth="2.5" opacity="0.75" />
              <text
                x="180"
                y="266"
                textAnchor="middle"
                fill="#EF4444"
                fontFamily="'Space Grotesk', sans-serif"
                fontSize="24"
                fontWeight="900"
              >
                {lowNodeLabel}
              </text>
            </g>
          )}

          {/* High Node Marker (Peak) */}
          {relFrame >= 30 && (
            <g transform={`translate(340, 35) scale(${highNodeScale}) translate(-340, -35)`}>
              <circle cx="340" cy="35" r="16" fill="#D4AF37" filter="url(#glow-v)" />
              <circle cx="340" cy="35" r="30" fill="none" stroke="#D4AF37" strokeWidth="3" opacity="0.85" />
              <text
                x="320"
                y="14"
                textAnchor="end"
                fill="#FEF08A"
                fontFamily="'Space Grotesk', sans-serif"
                fontSize="26"
                fontWeight="900"
              >
                {highNodeLabel}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Summary Pill */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(16px, 3.2vw, 24px)",
            fontWeight: 800,
            color: "#0F172A",
            backgroundColor: "#D4AF37",
            padding: "12px 36px",
            borderRadius: 9999,
            letterSpacing: "0.14em",
            boxShadow: "0 0 32px rgba(212, 175, 55, 0.55)",
          }}
        >
          REBOUND CONFIRMED
        </span>
      </div>
    </div>
  );
};

