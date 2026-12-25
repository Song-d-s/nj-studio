import React from "react";
import { useCurrentFrame } from "remotion";

export interface GiantEchoTextProps {
  text: string;
  fontSize?: number;
  driftRangePx?: number; // default ±18px
  driftSpeed?: number;
  color?: string;
  outlineOnly?: boolean;
  style?: React.CSSProperties;
}

/**
 * GiantEchoText — Preset 9: Giant Background Echo Text
 * 240px 4–6% opacity outline text drifting slowly (±18px)
 * behind foreground subject for layered editorial depth.
 */
export const GiantEchoText: React.FC<GiantEchoTextProps> = ({
  text,
  fontSize = 220,
  driftRangePx = 18,
  driftSpeed = 0.03,
  color = "rgba(237, 232, 220, 0.08)",
  outlineOnly = false,
  style = {},
}) => {
  const frame = useCurrentFrame();

  // Slow ambient drift: ±18px
  const driftX = Math.sin(frame * driftSpeed) * driftRangePx;
  const driftY = Math.cos(frame * (driftSpeed * 0.7)) * (driftRangePx * 0.4);

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) translate(${driftX}px, ${driftY}px)`,
        fontFamily: "'Anton', sans-serif",
        fontSize,
        fontWeight: 900,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        whiteSpace: "nowrap",
        color: outlineOnly ? "transparent" : color,
        WebkitTextStroke: outlineOnly ? `2.5px ${color}` : "none",
        pointerEvents: "none",
        userSelect: "none",
        zIndex: 1,
        willChange: "transform",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

