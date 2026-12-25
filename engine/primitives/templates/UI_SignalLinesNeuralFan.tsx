import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { springConfig } from "../curves";

export interface UI_SignalLinesNeuralFanProps {
  originLabel?: string;
  endpoints?: { label: string; color: string }[];
}

/**
 * UI_SignalLinesNeuralFan — 16:9 / 9:16 (5.0s = 150 frames)
 * Thin glowing white/gold Bézier signal lines branch outward from one origin node
 * to 5-6 labeled endpoints via staggered evolvePath.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Cyber HUD & Radar / Obsidian & Gold
 */
export const UI_SignalLinesNeuralFan: React.FC<UI_SignalLinesNeuralFanProps> = ({
  originLabel = "AI CORE",
  endpoints = [
    { label: "HOOKS", color: "#FFFFFF" },
    { label: "CHARTS", color: "#D4AF37" },
    { label: "UI", color: "#E63946" },
    { label: "3D WORLDS", color: "#38BDF8" },
    { label: "SFX MASTER", color: "#A855F7" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Paths definition for 5 fan lines from (x: 40, y: 150)
  // viewBox: 0 0 400 300
  const origin = { x: 50, y: 150 };
  const targets = [
    { x: 340, y: 40 },
    { x: 340, y: 95 },
    { x: 340, y: 150 },
    { x: 340, y: 205 },
    { x: 340, y: 260 },
  ];

  const paths = targets.map((t) => {
    // Cubic bezier curve
    const c1x = origin.x + 100;
    const c1y = origin.y;
    const c2x = t.x - 100;
    const c2y = t.y;
    return `M ${origin.x} ${origin.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${t.x} ${t.y}`;
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#050609",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 30,
      }}
    >
      <svg
        viewBox="0 0 400 300"
        style={{ width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <filter id="glow-fan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Evolving Bézier Signal Lines */}
        {paths.map((d, i) => {
          const delay = i * 6;
          const lineSpring = spring({
            frame: frame - delay,
            fps,
            config: springConfig.fluidEntrance,
          });
          const progress = interpolate(lineSpring, [0, 1], [0, 1]);
          const evolved = evolvePath(progress, d);
          const ep = endpoints[i] || { label: `NODE ${i}`, color: "#FFFFFF" };

          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={ep.color}
                strokeWidth={2.4}
                strokeDasharray={evolved.strokeDasharray}
                strokeDashoffset={evolved.strokeDashoffset}
                strokeLinecap="round"
                filter="url(#glow-fan)"
                opacity={0.92}
              />

              {/* Endpoint Node & Label */}
              {progress > 0.85 && (
                <g>
                  <circle
                    cx={targets[i].x}
                    cy={targets[i].y}
                    r={5}
                    fill={ep.color}
                    filter="url(#glow-fan)"
                  />
                  <text
                    x={targets[i].x + 14}
                    y={targets[i].y + 4}
                    fill={ep.color}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={12}
                    fontWeight={700}
                    letterSpacing="0.1em"
                  >
                    {ep.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Central Origin Node */}
        <circle
          cx={origin.x}
          cy={origin.y}
          r={12}
          fill="#FFFFFF"
          filter="url(#glow-fan)"
        />
        <circle
          cx={origin.x}
          cy={origin.y}
          r={20}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.5}
          opacity={0.4 + Math.sin(frame * 0.1) * 0.25}
        />
        <text
          x={origin.x}
          y={origin.y + 36}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'JetBrains Mono', monospace"
          fontSize={11}
          fontWeight={800}
          letterSpacing="0.16em"
        >
          {originLabel}
        </text>
      </svg>
    </div>
  );
};

