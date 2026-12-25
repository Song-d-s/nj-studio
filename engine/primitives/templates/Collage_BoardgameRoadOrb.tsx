import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export interface Collage_BoardgameRoadOrbProps {
  milestones?: { name: string; x: number; y: number }[];
  mapBg?: string;
}

/**
 * Collage_BoardgameRoadOrb — 16:9 / 9:16 (5.0s = 150 frames)
 * Tactile parchment map with curved dark-brown road SVG path; glowing white orb
 * traces smoothly between 4 story milestones (Setup -> Conflict -> Twist -> Verdict).
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Warm Archival Paper / Swiss Brutalist Light Paper
 */
export const Collage_BoardgameRoadOrb: React.FC<Collage_BoardgameRoadOrbProps> = ({
  milestones = [
    { name: "01 SETUP", x: 45, y: 190 },
    { name: "02 CONFLICT", x: 170, y: 75 },
    { name: "03 TWIST", x: 280, y: 155 },
    { name: "04 VERDICT", x: 380, y: 60 },
  ],
  mapBg = "#C9AD88",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Progress along the path: 0 -> 1 back and forth
  const cycle = (frame / fps) * (Math.PI / 2.5);
  const t = (Math.sin(cycle) + 1) / 2;

  // Approximate spline point for glowing orb
  // Curve: P0=(45, 190), P1=(140, 50), P2=(260, 210), P3=(380, 60)
  const orbX =
    Math.pow(1 - t, 3) * 45 +
    3 * Math.pow(1 - t, 2) * t * 140 +
    3 * (1 - t) * Math.pow(t, 2) * 260 +
    Math.pow(t, 3) * 380;
  const orbY =
    Math.pow(1 - t, 3) * 190 +
    3 * Math.pow(1 - t, 2) * t * 50 +
    3 * (1 - t) * Math.pow(t, 2) * 210 +
    Math.pow(t, 3) * 60;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: mapBg,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <svg
        viewBox="0 0 440 260"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <filter id="orb-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Curved Road Path */}
        <path
          d="M 45 190 C 140 50, 260 210, 380 60"
          fill="none"
          stroke="#5C4328"
          strokeWidth={32}
          strokeLinecap="round"
        />
        <path
          d="M 45 190 C 140 50, 260 210, 380 60"
          fill="none"
          stroke="#E5D3B8"
          strokeWidth={4}
          strokeDasharray="10 8"
          strokeLinecap="round"
        />

        {/* Milestone Markers */}
        {milestones.map((m, i) => (
          <g key={i}>
            <circle cx={m.x} cy={m.y} r={9} fill="#3A2815" />
            <circle cx={m.x} cy={m.y} r={5} fill="#D4AF37" />
            <text
              x={m.x}
              y={m.y - 18}
              textAnchor="middle"
              fill="#261A0E"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={11}
              fontWeight={800}
              letterSpacing="0.08em"
            >
              {m.name}
            </text>
          </g>
        ))}

        {/* Glowing White Orb Tracing the Path */}
        <circle
          cx={orbX}
          cy={orbY}
          r={12}
          fill="#FFFFFF"
          filter="url(#orb-glow)"
        />
      </svg>
    </div>
  );
};

