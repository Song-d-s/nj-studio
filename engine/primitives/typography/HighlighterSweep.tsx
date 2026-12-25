import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface HighlighterSweepProps {
  children: React.ReactNode;
  delayFrames?: number;
  highlightColor?: string;
  textColor?: string;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * HighlighterSweep — Preset 3: Felt-Tip Evidence Sweep
 * Semi-transparent gold/crimson bar sweeps scaleX(0 -> 1) behind text
 * over 0.65s using tuned cubic-bezier / spring physics.
 */
export const HighlighterSweep: React.FC<HighlighterSweepProps> = ({
  children,
  delayFrames = 5,
  highlightColor = "#D4AF37",
  textColor = "#111214",
  style = {},
  className = "",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0.65s (approx 20 frames at 30fps) sweep
  const p = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: springConfig.fluidEntrance,
  });

  const scaleX = interpolate(p, [0, 1], [0, 1]);

  return (
    <span
      className={className}
      style={{
        position: "relative",
        display: "inline-block",
        padding: "2px 8px",
        color: textColor,
        zIndex: 1,
        ...style,
      }}
    >
      {/* Background Animated Highlight Pill */}
      <span
        style={{
          position: "absolute",
          top: "12%",
          bottom: "10%",
          left: 0,
          right: 0,
          backgroundColor: highlightColor,
          transform: `scaleX(${scaleX})`,
          transformOrigin: "left center",
          zIndex: -1,
          opacity: 0.88,
          borderRadius: 4,
          boxShadow: `0 0 20px ${highlightColor}66`,
        }}
      />
      {children}
    </span>
  );
};

