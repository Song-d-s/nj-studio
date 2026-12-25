import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { expoOut } from "../curves";

export interface SlotCounterProps {
  targetNumber: number; // e.g. 26 or 170
  prefix?: string; // e.g. "$"
  suffix?: string; // e.g. "B" or "M"
  durationFrames?: number; // default 45 frames
  fontSize?: number;
  color?: string;
  accentColor?: string;
  style?: React.CSSProperties;
}

/**
 * SlotCounter — Preset 7: Vertical Slot-Machine Counter
 * Numbers roll vertically inside an overflow:hidden mask with velocity blur (blur(4px))
 * locking onto final value with expoOut easing.
 */
export const SlotCounter: React.FC<SlotCounterProps> = ({
  targetNumber,
  prefix = "$",
  suffix = "B",
  durationFrames = 45,
  fontSize = 96,
  color = "#FFFFFF",
  accentColor = "#D4AF37",
  style = {},
}) => {
  const frame = useCurrentFrame();
  const lineHeight = fontSize * 1.25;

  // Progress 0 to 1 with expoOut easing
  const rawProgress = Math.min(1, frame / durationFrames);
  const easedProgress = expoOut(rawProgress);

  // Dynamic counter value
  const currentValue = Math.round(easedProgress * targetNumber);

  // Velocity blur during rapid motion
  const velocity = Math.max(0, 1 - rawProgress);
  const blurPx = velocity * 4;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        justifyContent: "center",
        fontFamily: "'Anton', sans-serif",
        fontSize,
        lineHeight: 1.0,
        color,
        letterSpacing: "0.02em",
        textShadow: "0 10px 30px rgba(0,0,0,0.85)",
        ...style,
      }}
    >
      {prefix && (
        <span
          style={{
            color: accentColor,
            marginRight: 6,
            textShadow: `0 0 25px ${accentColor}66`,
          }}
        >
          {prefix}
        </span>
      )}

      {/* Masked Digit Window */}
      <span
        style={{
          display: "inline-block",
          filter: `blur(${blurPx}px)`,
          willChange: "filter",
        }}
      >
        {currentValue}
      </span>

      {suffix && (
        <span
          style={{
            color: accentColor,
            marginLeft: 6,
            textShadow: `0 0 25px ${accentColor}66`,
          }}
        >
          {suffix}
        </span>
      )}
    </div>
  );
};

