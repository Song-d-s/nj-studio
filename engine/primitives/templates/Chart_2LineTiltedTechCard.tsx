import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { springConfig } from "../curves";

export interface Chart_2LineTiltedTechCardProps {
  title?: string;
  badgeLabel?: string;
  metricCyanLabel?: string;
  metricCrimsonLabel?: string;
}

/**
 * Chart_2LineTiltedTechCard — 16:9 / 9:16 (4.0s = 120 frames)
 * 2.5D tilted tech spec card (perspective 1100px, rotateX 12deg, rotateY -8deg)
 * with 2 comparative SVG metric curves (cyan #00E5FF vs crimson #FF2A55)
 * and live delta badge +312% ALPHA.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Cyber HUD & Radar / Apple Liquid Glass
 */
export const Chart_2LineTiltedTechCard: React.FC<Chart_2LineTiltedTechCardProps> = ({
  title = "AI COMPUTE BENCHMARK // v6.2",
  badgeLabel = "+312% ALPHA",
  metricCyanLabel = "NJ STUDIO OS (480 FPS)",
  metricCrimsonLabel = "LEGACY RENDER (11 FPS)",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Card entrance with 2.5D tilt
  const cardSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const cardTranslateY = interpolate(cardSpring, [0, 1], [60, 0]);
  const cardOpacity = interpolate(cardSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Curve 1 (Cyan exponential rise): M 20 160 Q 140 150, 220 80 T 360 20
  const pathCyan = "M 20 160 Q 140 150, 220 80 T 360 20";
  // Curve 2 (Crimson flat/declining): M 20 160 Q 120 165, 240 155 T 360 170
  const pathCrimson = "M 20 160 Q 120 165, 240 155 T 360 170";

  const curveSpring = spring({
    frame: frame - 10,
    fps,
    config: springConfig.fluidEntrance,
  });
  const progress = interpolate(curveSpring, [0, 1], [0, 1]);
  const evolvedCyan = evolvePath(progress, pathCyan);
  const evolvedCrimson = evolvePath(progress, pathCrimson);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#050608",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1100,
        padding: "0 24px",
      }}
    >
      {/* 2.5D Tilted Tech Card */}
      <div
        style={{
          width: "100%",
          maxWidth: 620,
          backgroundColor: "#0B0E14",
          borderRadius: 20,
          border: "1px solid rgba(0, 229, 255, 0.25)",
          boxShadow:
            "0 20px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(0, 229, 255, 0.12)",
          transform: `rotateX(12deg) rotateY(-8deg) translateY(${cardTranslateY}px)`,
          opacity: cardOpacity,
          padding: 28,
        }}
      >
        {/* Card Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "clamp(10px, 1.8vw, 13px)",
                color: "#64748B",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
              }}
            >
              PERFORMANCE RATIO
            </div>
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 800,
                fontSize: "clamp(15px, 2.8vw, 20px)",
                color: "#FFFFFF",
                marginTop: 4,
              }}
            >
              {title}
            </div>
          </div>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              fontWeight: 800,
              color: "#00E5FF",
              backgroundColor: "rgba(0, 229, 255, 0.12)",
              border: "1px solid rgba(0, 229, 255, 0.4)",
              padding: "6px 14px",
              borderRadius: 9999,
              letterSpacing: "0.1em",
              boxShadow: "0 0 16px rgba(0, 229, 255, 0.25)",
            }}
          >
            {badgeLabel}
          </span>
        </div>

        {/* 2-Line Comparative Graph */}
        <div style={{ width: "100%", height: 200 }}>
          <svg
            viewBox="0 0 380 200"
            style={{ width: "100%", height: "100%", overflow: "visible" }}
          >
            <defs>
              <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Gridlines */}
            <line x1="20" y1="50" x2="360" y2="50" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
            <line x1="20" y1="100" x2="360" y2="100" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
            <line x1="20" y1="150" x2="360" y2="150" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />

            {/* Crimson Curve (Legacy) */}
            <path
              d={pathCrimson}
              fill="none"
              stroke="#FF2A55"
              strokeWidth={3}
              strokeDasharray={evolvedCrimson.strokeDasharray}
              strokeDashoffset={evolvedCrimson.strokeDashoffset}
              strokeLinecap="round"
              opacity={0.8}
            />

            {/* Cyan Curve (NJ Studio) */}
            <path
              d={pathCyan}
              fill="none"
              stroke="#00E5FF"
              strokeWidth={4}
              strokeDasharray={evolvedCyan.strokeDasharray}
              strokeDashoffset={evolvedCyan.strokeDashoffset}
              strokeLinecap="round"
              filter="url(#glow-cyan)"
            />

            {/* Cyan Peak Dot */}
            {progress > 0.9 && (
              <circle cx="360" cy="20" r="7" fill="#00E5FF" filter="url(#glow-cyan)" />
            )}
          </svg>
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid rgba(255,255,255,0.08)",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#00E5FF" }} />
            <span style={{ color: "#00E5FF" }}>{metricCyanLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FF2A55" }} />
            <span style={{ color: "#FF2A55" }}>{metricCrimsonLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

