import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface Chart_LineLogoBounceProps {
  title?: string;
  badgeLabel?: string;
  metricChange?: string;
  curveColorStart?: string;
  curveColorEnd?: string;
  stylePack?: StylePackId;
}

/**
 * Chart_LineLogoBounce — 9:16 (4.0s = 120 frames)
 * Rising SVG gradient spline draws smoothly while a circular emblem
 * physically bounces along the curve with a live trailing +180% pill tag.
 */
export const Chart_LineLogoBounce: React.FC<Chart_LineLogoBounceProps> = ({
  title = "EXPONENTIAL AD VALUATION",
  badgeLabel = "ZD",
  metricChange = "+180%",
  curveColorStart,
  curveColorEnd,
  stylePack = "ObsidianGold",
}) => {
  const pack = getStylePack(stylePack);
  const activeStart = curveColorStart || pack.palette.accentSecondary;
  const activeEnd = curveColorEnd || pack.palette.accentPrimary;

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Draw progress for the path (0 to 1 over frames 10-60)
  const drawSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: springConfig.fluidEntrance,
  });

  const pathProgress = interpolate(drawSpring, [0, 1], [0, 1]);

  // Total path length approximate for M 40 480 Q 280 440, 520 260 T 920 80
  // Parameterized t = pathProgress:
  // Approximate head coordinates:
  const t = pathProgress;
  // Quadratic/cubic spline bezier evaluation:
  // P0 = (60, 520), P1 = (360, 500), P2 = (600, 280), P3 = (900, 90)
  const cx =
    Math.pow(1 - t, 3) * 60 +
    3 * Math.pow(1 - t, 2) * t * 360 +
    3 * (1 - t) * Math.pow(t, 2) * 600 +
    Math.pow(t, 3) * 900;
  const cy =
    Math.pow(1 - t, 3) * 520 +
    3 * Math.pow(1 - t, 2) * t * 500 +
    3 * (1 - t) * Math.pow(t, 2) * 280 +
    Math.pow(t, 3) * 90;

  // Bouncing micro-offset for the emblem
  const bounceY = Math.sin(frame * 0.35) * (frame > 65 ? 8 : 4);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 45%, #10141d 0%, #06070a 90%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "160px 60px 180px 60px",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div style={{ zIndex: 10 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: "rgba(255,255,255,0.6)",
              textTransform: "uppercase",
            }}
          >
            GROWTH TRAJECTORY
          </div>
          <div
            style={{
              fontFamily: "'Anton', sans-serif",
              fontSize: 28,
              background: "#D4AF37",
              color: "#000",
              padding: "6px 20px",
              borderRadius: 30,
              fontWeight: 900,
              boxShadow: "0 0 25px rgba(212,175,55,0.6)",
            }}
          >
            {metricChange}
          </div>
        </div>

        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: "0.04em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
      </div>

      {/* SVG Curve Container */}
      <div
        style={{
          width: "100%",
          height: 620,
          position: "relative",
          zIndex: 10,
        }}
      >
        <svg
          viewBox="0 0 960 620"
          style={{
            width: "100%",
            height: "100%",
            overflow: "visible",
          }}
        >
          <defs>
            <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={curveColorStart} />
              <stop offset="100%" stopColor={curveColorEnd} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="8" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Dotted Grid Guidelines */}
          <line
            x1="60"
            y1="520"
            x2="900"
            y2="520"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="8 8"
          />
          <line
            x1="60"
            y1="280"
            x2="900"
            y2="280"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="8 8"
          />
          <line
            x1="60"
            y1="90"
            x2="900"
            y2="90"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="8 8"
          />

          {/* Animated Rising Spline */}
          <path
            d="M 60 520 C 360 500, 600 280, 900 90"
            fill="none"
            stroke="url(#chartGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            filter="url(#glow)"
            strokeDasharray="1200"
            strokeDashoffset={interpolate(t, [0, 1], [1200, 0])}
          />
        </svg>

        {/* Bouncing Circular Logo / Emblem Tag */}
        <div
          style={{
            position: "absolute",
            left: cx - 40,
            top: cy - 40 + bounceY,
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #D4AF37, #E63946)",
            border: "3px solid #FFF",
            boxShadow:
              "0 0 35px rgba(212,175,55,0.8), 0 10px 25px rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Anton', sans-serif",
            fontSize: 32,
            color: "#FFF",
            pointerEvents: "none",
          }}
        >
          {badgeLabel}
        </div>
      </div>

      {/* Footer Benchmark */}
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 20,
          color: "rgba(255,255,255,0.5)",
          textAlign: "center",
          letterSpacing: "0.15em",
        }}
      >
        DOJ EXHIBIT // MONOPOLY RULING 2024
      </div>
    </div>
  );
};

