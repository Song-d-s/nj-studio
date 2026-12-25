import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Chart_StackedTunnelCounterProps {
  targetValue?: number;
  suffix?: string;
  prefix?: string;
  topLabel?: string;
  subheadline?: string;
}

/**
 * Chart_StackedTunnelCounter — 9:16 (4.0s = 120 frames)
 * Top and bottom perspective photo/card stacks frame a giant spring counter
 * accelerating smoothly to target (e.g. 170M Users).
 * Cleared Fonts: Anton, JetBrains Mono, Inter
 * Palette: Swiss Brutalist Light Paper / Obsidian & Gold
 */
export const Chart_StackedTunnelCounter: React.FC<Chart_StackedTunnelCounterProps> = ({
  targetValue = 170,
  suffix = "M USERS",
  prefix = "",
  topLabel = "PRIMARY SCALE VERIFICATION",
  subheadline = "GLOBAL ADOPTION TIMELINE",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Counter animation: expoOut spring
  const countSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const currentNum = Math.floor(interpolate(countSpring, [0, 1], [0, targetValue]));

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#F8F6F2",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "40px 24px",
      }}
    >
      {/* Top Card Stack (Perspective Tunnel) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(15px, 3.0vw, 22px)",
            fontWeight: 800,
            color: "#64748B",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          {topLabel}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div
            style={{
              width: 320,
              height: 20,
              borderRadius: 6,
              backgroundColor: "#1E293B",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transform: "scale(0.92)",
            }}
          />
          <div
            style={{
              width: 270,
              height: 18,
              borderRadius: 5,
              backgroundColor: "#334155",
              transform: "scale(0.86)",
            }}
          />
          <div
            style={{
              width: 210,
              height: 16,
              borderRadius: 4,
              backgroundColor: "#475569",
              transform: "scale(0.80)",
            }}
          />
        </div>
      </div>

      {/* Hero Center Numerical Counter */}
      <div style={{ textAlign: "center", zIndex: 10 }}>
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(16px, 3.4vw, 24px)",
            fontWeight: 800,
            color: "#D4AF37",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          {subheadline}
        </div>
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(80px, 19vw, 160px)",
            lineHeight: 0.95,
            color: "#EDE8DC",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            textShadow: "0 8px 32px rgba(212, 175, 55, 0.45)",
          }}
        >
          {prefix}
          {currentNum}
          {suffix}
        </div>
      </div>

      {/* Bottom Card Stack (Perspective Tunnel) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: 210,
            height: 16,
            borderRadius: 4,
            backgroundColor: "#475569",
            transform: "scale(0.80)",
          }}
        />
        <div
          style={{
            width: 270,
            height: 18,
            borderRadius: 5,
            backgroundColor: "#334155",
            transform: "scale(0.86)",
          }}
        />
        <div
          style={{
            width: 320,
            height: 20,
            borderRadius: 6,
            backgroundColor: "#1E293B",
            boxShadow: "0 6px 16px rgba(0,0,0,0.18)",
            transform: "scale(0.92)",
          }}
        />
      </div>
    </div>
  );
};

