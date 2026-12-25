import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Chart_DarkRedMetricDropProps {
  headline?: string;
  metric?: string;
  metricDelta?: string;
  subheadline?: string;
}

/**
 * Chart_DarkRedMetricDrop — 9:16 (4.0s = 120 frames)
 * High-contrast dark noir background #06070A; giant crimson metric with down arrow
 * and shock red glow (#FF2A55), baseline comparison bar, and alert pulse.
 * Cleared Fonts: Anton, JetBrains Mono, Inter
 * Palette: Dark Noir Dossier / Noir Crimson
 */
export const Chart_DarkRedMetricDrop: React.FC<Chart_DarkRedMetricDropProps> = ({
  headline = "MARKET VALUE COLLAPSE",
  metric = "-$84.2B",
  metricDelta = "78% IN 48 HOURS",
  subheadline = "CATASTROPHIC DOWNTURN",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Metric impact drop
  const dropSpring = spring({
    frame,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const scale = interpolate(dropSpring, [0, 1], [1.4, 1.0]);
  const opacity = interpolate(dropSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Shock glow pulse
  const shockPulse = 1 + Math.sin(frame * 0.12) * 0.15;

  // Comparison bar growth
  const barSpring = spring({
    frame: frame - 15,
    fps,
    config: springConfig.fluidEntrance,
  });
  const barWidth = interpolate(barSpring, [0, 1], [0, 84]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#06070A",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 24px",
      }}
    >
      {/* Background radial alert flash */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255, 42, 85, 0.22) 0%, transparent 70%)",
          filter: "blur(40px)",
          transform: `scale(${shockPulse})`,
          pointerEvents: "none",
        }}
      />

      {/* Subheadline Tag */}
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "clamp(11px, 2.2vw, 17px)",
          fontWeight: 700,
          color: "#FF2A55",
          letterSpacing: "0.26em",
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        {subheadline}
      </div>

      {/* Headline */}
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 800,
          fontSize: "clamp(22px, 4.8vw, 38px)",
          color: "#FFFFFF",
          textAlign: "center",
          letterSpacing: "-0.01em",
          marginBottom: 32,
        }}
      >
        {headline}
      </div>

      {/* Hero Metric Drop */}
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: "center",
          marginBottom: 36,
        }}
      >
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(68px, 17vw, 150px)",
            lineHeight: 0.9,
            color: "#FF2A55",
            letterSpacing: "0.02em",
            textShadow: `0 0 ${40 * shockPulse}px rgba(255, 42, 85, 0.65)`,
          }}
        >
          {metric}
        </div>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(13px, 2.8vw, 22px)",
            fontWeight: 800,
            color: "#FECDD3",
            letterSpacing: "0.18em",
            marginTop: 14,
          }}
        >
          ▼ {metricDelta}
        </div>
      </div>

      {/* Baseline Comparison Bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: "#94A3B8",
          }}
        >
          <span>BASELINE VALUATION</span>
          <span style={{ color: "#FF2A55" }}>-84% REMAINING</span>
        </div>
        <div
          style={{
            width: "100%",
            height: 10,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderRadius: 9999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${barWidth}%`,
              height: "100%",
              backgroundColor: "#FF2A55",
              boxShadow: "0 0 14px #FF2A55",
            }}
          />
        </div>
      </div>
    </div>
  );
};

