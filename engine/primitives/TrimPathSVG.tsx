import React, { useId } from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";

export type ArrowArchetype =
  | "curved-glow"
  | "hand-drawn-chalk"
  | "dashed-data-beam"
  | "tactical-leader"
  | "lottie-arrow";

export interface TrimPathSVGProps {
  d: string;
  progress: number; // 0 to 1
  archetype?: ArrowArchetype;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeLinejoin?: "round" | "bevel" | "miter";
  strokeDasharray?: string;
  glowColor?: string;
  glowRadius?: number;
  width?: number | string;
  height?: number | string;
  viewBox?: string;
  arrowHead?: boolean;
  markerId?: string;
  stopDistance?: number; // Law 4: stops 25-40px short of target (default: 30)
  label?: string; // For tactical-leader elbow callout
  lottieAnimationData?: any; // For lottie-arrow
  style?: React.CSSProperties;
}

export const TrimPathSVG: React.FC<TrimPathSVGProps> = ({
  d,
  progress,
  archetype = "curved-glow",
  stroke = "#D4AF37",
  strokeWidth = 6.0, // 5-7px bold high-contrast stroke
  strokeLinecap = "round",
  strokeLinejoin = "round",
  strokeDasharray,
  glowColor = "rgba(0, 229, 255, 0.8)",
  glowRadius = 12,
  width = "100%",
  height = "100%",
  viewBox = "0 0 100 100",
  arrowHead = true,
  markerId,
  stopDistance = 30, // Default 30px stop before target
  label,
  lottieAnimationData,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const generatedId = useId().replace(/:/g, "_");
  const actualMarkerId = markerId || `arrow_${generatedId}`;

  // 1. Path metrics & stopDistance calculation
  let totalLength = 100;
  try {
    totalLength = getLength(d);
  } catch {
    totalLength = 100;
  }
  const effectiveLength = Math.max(10, totalLength - stopDistance);
  const maxProgressRatio = effectiveLength / totalLength;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const effectiveProgress = clampedProgress * maxProgressRatio;

  // 2. Archetype 1: Curved Glow - Elastic micro-bounce (0.7 -> 1.15 -> 1.0) on completion
  const headSpring = spring({
    frame: frame - Math.floor(clampedProgress * 20),
    fps,
    config: { damping: 10, stiffness: 200, mass: 0.5 },
  });
  const headBounce = interpolate(headSpring, [0, 1], [0.75, 1.0]);

  // 3. Archetype 2: Hand-drawn Chalk - 12fps line-boil turbulence seed
  const boilSeed = Math.floor(frame / 2.5);
  const chalkWobble = Math.sin(boilSeed * 4.3) * 0.7;
  const chalkDash = "8 3 4 3 6 4";

  // 4. Archetype 3: Dashed Data Beam - Continuous animated dash offset + energy pulse dot
  const dashOffset = -frame * 3.5;
  let pulsePoint = { x: 0, y: 0 };
  try {
    const pulseDist = (effectiveLength * ((frame * 0.04) % 1));
    pulsePoint = getPointAtLength(d, Math.min(effectiveLength, pulseDist)) ?? { x: 50, y: 50 };
  } catch {
    pulsePoint = { x: 50, y: 50 };
  }

  // 5. Archetype 4: Tactical Leader - Anchor target dot + elbow callout label
  let startPoint = { x: 0, y: 0 };
  let endPoint = { x: 0, y: 0 };
  try {
    startPoint = getPointAtLength(d, 0) ?? { x: 10, y: 10 };
    endPoint = getPointAtLength(d, effectiveLength * clampedProgress) ?? { x: 80, y: 80 };
  } catch {
    startPoint = { x: 10, y: 10 };
    endPoint = { x: 80, y: 80 };
  }
  const anchorPulse = interpolate(Math.sin(frame * 0.2), [-1, 1], [3, 5.5]);

  // Evolved path for drawing
  const evolved = evolvePath(effectiveProgress, d);

  // Archetype 5: Native Lottie Arrow fallback (pure SVG render)
  if (archetype === "lottie-arrow" && lottieAnimationData) {
    return (
      <div style={{ width, height, ...style }}>
        <svg viewBox={viewBox} style={{ width: "100%", height: "100%" }}>
          <path
            d={d}
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill="none"
          />
        </svg>
      </div>
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBox}
      style={{
        overflow: "visible",
        ...style,
      }}
    >
      <defs>
        {/* Custom Chevron Arrowhead with Micro-Bounce */}
        {arrowHead && (
          <marker
            id={actualMarkerId}
            viewBox="0 0 12 12"
            refX="7"
            refY="6"
            markerWidth={8 * (archetype === "curved-glow" ? headBounce : 1.0)}
            markerHeight={8 * (archetype === "curved-glow" ? headBounce : 1.0)}
            orient="auto-start-reverse"
          >
            <path
              d="M 1 2 L 9 6 L 1 10 L 4 6 z"
              fill={stroke}
              style={{
                filter: glowColor
                  ? `drop-shadow(0 0 ${Math.min(glowRadius, 8)}px ${glowColor})`
                  : undefined,
              }}
            />
          </marker>
        )}
      </defs>

      {/* Main Vector Path */}
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth + (archetype === "hand-drawn-chalk" ? chalkWobble : 0)}
        strokeLinecap={strokeLinecap}
        strokeLinejoin={strokeLinejoin}
        strokeDasharray={
          archetype === "hand-drawn-chalk"
            ? chalkDash
            : archetype === "dashed-data-beam"
            ? "10 8"
            : strokeDasharray || evolved.strokeDasharray
        }
        strokeDashoffset={
          archetype === "dashed-data-beam"
            ? dashOffset
            : evolved.strokeDashoffset
        }
        markerEnd={
          arrowHead && clampedProgress > 0.08
            ? `url(#${actualMarkerId})`
            : undefined
        }
        style={{
          filter: glowColor ? `drop-shadow(0 0 ${glowRadius}px ${glowColor})` : undefined,
        }}
      />

      {/* Archetype 3: Energy Pulse Dot on Data Beam */}
      {archetype === "dashed-data-beam" && clampedProgress > 0.1 && (
        <circle
          cx={pulsePoint.x}
          cy={pulsePoint.y}
          r={5}
          fill="#FFFFFF"
          style={{
            filter: `drop-shadow(0 0 10px ${glowColor}) drop-shadow(0 0 18px #FFFFFF)`,
          }}
        />
      )}

      {/* Archetype 4: Tactical Leader Anchor Dot & Elbow Label */}
      {archetype === "tactical-leader" && (
        <>
          {/* Target Anchor Dot */}
          <circle
            cx={startPoint.x}
            cy={startPoint.y}
            r={anchorPulse}
            fill="none"
            stroke={stroke}
            strokeWidth={2}
          />
          <circle
            cx={startPoint.x}
            cy={startPoint.y}
            r={2}
            fill={stroke}
          />

          {/* Staggered Elbow Micro-Label */}
          {label && clampedProgress > 0.5 && (
            <text
              x={endPoint.x + 8}
              y={endPoint.y - 8}
              fill="#FFFFFF"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={14}
              fontWeight={800}
              letterSpacing="0.1em"
              style={{
                filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.9))",
              }}
            >
              {label}
            </text>
          )}
        </>
      )}
    </svg>
  );
};

export default TrimPathSVG;
