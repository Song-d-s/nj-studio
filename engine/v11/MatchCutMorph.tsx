import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { whipZoom } from "./SpeedGraphCurves";

export interface MatchCutMorphProps {
  morphStartFrame: number;
  morphDurationFrames?: number;
  buttonWidth?: number;
  buttonHeight?: number;
  buttonRadius?: number;
  glowColor?: string;
  children: React.ReactNode;
}

/**
 * Smoothly expands/morphs a clicked UI element (e.g., glowing DEPLOY button)
 * in scale, border-radius, and glow into the full-bleed backdrop of the next 3D node
 * so there is ZERO hard cut.
 */
export const MatchCutMorph: React.FC<MatchCutMorphProps> = ({
  morphStartFrame,
  morphDurationFrames = 20,
  buttonWidth = 380,
  buttonHeight = 112,
  buttonRadius = 999,
  glowColor = "rgba(56, 189, 248, 0.75)",
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < morphStartFrame) return null;

  const rawT = Math.max(0, Math.min(1, (frame - morphStartFrame) / Math.max(1, morphDurationFrames)));
  const { value: t } = whipZoom(rawT);

  const w = interpolate(t, [0, 1], [buttonWidth, 1920]);
  const h = interpolate(t, [0, 1], [buttonHeight, 1080]);
  const radius = interpolate(t, [0, 0.7, 1], [buttonRadius, 48, 0]);
  const shockOpacity = interpolate(rawT, [0, 0.35, 1], [0, 0.9, 0]);
  const shockScale = interpolate(t, [0, 1], [0.9, 2.2]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "relative",
          width: w,
          height: h,
          borderRadius: radius,
          overflow: "hidden",
          boxShadow: `0 0 ${interpolate(t, [0, 1], [48, 0]).toFixed(0)}px ${glowColor}`,
        }}
      >
        {children}
      </div>

      {/* Radial shockwave ring on explosion */}
      {shockOpacity > 0.02 && (
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: "50%",
            border: "5px solid rgba(125, 211, 252, 0.85)",
            boxShadow: `0 0 60px ${glowColor}`,
            transform: `scale(${shockScale.toFixed(3)})`,
            opacity: shockOpacity,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
