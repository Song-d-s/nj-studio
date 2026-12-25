import React, { useId } from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { springConfig } from "../curves";

export type ArrowArchetype =
  | "curved-glow"
  | "hand-drawn-loop"
  | "dashed-money-trail"
  | "tapered-ribbon"
  | "triple-chevron"
  | "callout-elbow"
  | "double-span"
  | "spiral-orbit"
  | "chalk-rough"
  | "elastic-overshoot";

export interface AnimatedArrowProps {
  archetype?: ArrowArchetype;
  progress?: number; // 0 to 1 (if omitted, driven by frame spring)
  delayFrames?: number;
  color?: string;
  strokeWidth?: number;
  glowColor?: string;
  glowRadius?: number;
  width?: number | string;
  height?: number | string;
  viewBox?: string;
  stopDistancePx?: number; // Law 2: stops 24–30px short of target (default: 28)
  label?: string; // Optional callout label
  style?: React.CSSProperties;
}

/**
 * AnimatedArrow — Unified 10-Archetype SVG Arrow Engine
 * Powered by @remotion/paths evolvePath, 24fps line-boil,
 * pulsing origin nodes, feTurbulence filters, and 24-30px stop clearance.
 */
export const AnimatedArrow: React.FC<AnimatedArrowProps> = ({
  archetype = "curved-glow",
  progress: externalProgress,
  delayFrames = 0,
  color,
  strokeWidth = 6.0,
  glowColor,
  glowRadius = 12,
  width = "100%",
  height = "100%",
  viewBox = "0 0 200 80",
  stopDistancePx = 28,
  label,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawId = useId().replace(/[:]/g, "_");

  // Determine animation progress
  const autoSpring = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config:
      archetype === "elastic-overshoot"
        ? { damping: 9, stiffness: 160, mass: 0.7 }
        : springConfig.fluidEntrance,
  });

  const progress =
    externalProgress !== undefined ? externalProgress : Math.min(1, Math.max(0, autoSpring));

  // Default color palette routing: bright high-contrast #D4AF37 or #E63946
  const primaryColor =
    color ||
    (archetype === "dashed-money-trail" || archetype === "callout-elbow" || archetype === "elastic-overshoot"
      ? "#E63946"
      : "#D4AF37");

  const actualGlow = glowColor || `${primaryColor}88`;

  // 24fps stepped line boil for hand-drawn-loop (cycles every 2 frames at 30fps)
  const boilStep = Math.floor(frame / 2) % 3;
  const boilX = boilStep === 1 ? 0.7 : boilStep === 2 ? -0.6 : 0;
  const boilY = boilStep === 1 ? -0.6 : boilStep === 2 ? 0.7 : 0;
  const boilRot = boilStep === 1 ? 0.45 : boilStep === 2 ? -0.45 : 0;

  // Pulsing origin circle (for dashed and elbow archetypes)
  const pulseR = interpolate(frame % 30, [0, 22, 30], [4, 13, 13]);
  const pulseOp = interpolate(frame % 30, [0, 22, 30], [1, 0, 0]);

  // Dynamic path data per archetype
  let pathD = "M 22 66 C 75 66, 130 50, 168 18"; // default curved-glow
  let showOriginPulse = false;
  let originX = 22;
  let originY = 66;

  if (archetype === "hand-drawn-loop") {
    pathD = "M 24 68 C 72 68, 128 16, 102 14 C 76 12, 82 68, 168 40";
  } else if (archetype === "dashed-money-trail") {
    pathD = "M 32 64 C 82 64, 96 24, 168 26";
    showOriginPulse = true;
    originX = 24;
    originY = 64;
  } else if (archetype === "tapered-ribbon") {
    pathD = "M 28 66 Q 100 20 166 32";
  } else if (archetype === "callout-elbow") {
    pathD = "M 38 66 L 38 24 Q 38 18 44 18 L 166 18";
    showOriginPulse = true;
    originX = 38;
    originY = 66;
  } else if (archetype === "spiral-orbit") {
    pathD = "M 35 20 C 12 48, 45 72, 95 66 C 138 60, 152 38, 142 24";
  } else if (archetype === "chalk-rough") {
    pathD = "M 24 60 Q 95 20 166 42";
  } else if (archetype === "elastic-overshoot") {
    pathD = "M 26 62 C 78 62, 114 26, 166 26";
  }

  // Evolve path using @remotion/paths
  const evolved = evolvePath(progress, pathD);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        display: "inline-block",
        ...style,
      }}
    >
      <svg
        viewBox={viewBox}
        style={{
          width: "100%",
          height: "100%",
          overflow: "visible",
          transform:
            archetype === "hand-drawn-loop"
              ? `translate(${boilX}px, ${boilY}px) rotate(${boilRot}deg)`
              : "none",
        }}
      >
        <defs>
          {/* Chalk feTurbulence filter */}
          {archetype === "chalk-rough" && (
            <filter id={`chalk_${rawId}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.18"
                numOctaves={2}
                result="noise"
              />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={2.8} />
            </filter>
          )}

          {/* Glow filter */}
          <filter id={`glow_${rawId}`}>
            <feGaussianBlur stdDeviation={glowRadius / 3} result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Arrowhead marker */}
          <marker
            id={`head_${rawId}`}
            viewBox="0 0 12 12"
            refX="10"
            refY="6"
            markerWidth="11"
            markerHeight="11"
            orient="auto-start-reverse"
          >
            <path d="M 1 2 L 11 6 L 1 10 Z" fill={primaryColor} />
          </marker>
        </defs>

        {/* 1. Pulsing Origin Node for tactical & money trail */}
        {showOriginPulse && (
          <g>
            <circle cx={originX} cy={originY} r={4.5} fill={primaryColor} />
            <circle
              cx={originX}
              cy={originY}
              r={pulseR}
              fill="none"
              stroke={primaryColor}
              strokeWidth={1.5}
              opacity={pulseOp}
            />
          </g>
        )}

        {/* 2. Archetype 5: Triple Chevron Special Render */}
        {archetype === "triple-chevron" ? (
          <g>
            {[0, 1, 2].map((idx) => {
              const chevDelay = idx * 4;
              const chevP = spring({
                frame: Math.max(0, frame - chevDelay),
                fps,
                config: springConfig.fluidEntrance,
              });
              const chevX = interpolate(chevP, [0, 1], [-16, 0]);
              const chevOp = interpolate(chevP, [0, 0.5, 1], [0, 1, 0.85]);
              const offsetX = 52 + idx * 28;
              return (
                <path
                  key={idx}
                  d={`M ${offsetX + chevX} 18 L ${offsetX + 24 + chevX} 40 L ${offsetX + chevX} 62`}
                  fill="none"
                  stroke={idx === 2 ? "#E63946" : primaryColor}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={chevOp}
                  filter={`url(#glow_${rawId})`}
                />
              );
            })}
          </g>
        ) : archetype === "double-span" ? (
          /* 3. Archetype 7: Double-Headed Span Special Render */
          <g>
            <line
              x1="90"
              y1="40"
              x2={interpolate(progress, [0, 1], [90, 24])}
              y2="40"
              stroke={primaryColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              markerEnd={`url(#head_${rawId})`}
            />
            <line
              x1="90"
              y1="40"
              x2={interpolate(progress, [0, 1], [90, 156])}
              y2="40"
              stroke={primaryColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              markerEnd={`url(#head_${rawId})`}
            />
          </g>
        ) : (
          /* 4. Single Evolving Stroke with Head */
          <g filter={archetype === "chalk-rough" ? `url(#chalk_${rawId})` : undefined}>
            <path
              d={evolved.strokeDasharray ? pathD : evolved.strokeDasharray || pathD}
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
              fill="none"
              stroke={primaryColor}
              strokeWidth={archetype === "tapered-ribbon" ? 6.5 : strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#glow_${rawId})`}
              markerEnd={progress > 0.88 ? `url(#head_${rawId})` : undefined}
            />
          </g>
        )}

        {/* Optional Tactical Label */}
        {label && progress > 0.6 && (
          <text
            x={172}
            y={24}
            fill={primaryColor}
            fontFamily="'JetBrains Mono', monospace"
            fontSize={12}
            fontWeight="bold"
            letterSpacing="0.08em"
          >
            {label}
          </text>
        )}
      </svg>
    </div>
  );
};

export default AnimatedArrow;

