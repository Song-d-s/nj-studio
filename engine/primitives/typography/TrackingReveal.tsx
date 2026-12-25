import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface TrackingRevealProps {
  text: string;
  delayFrames?: number;
  startLetterSpacing?: number; // default 0.38em
  endLetterSpacing?: number; // default 0.04em
  color?: string;
  fontFamily?: string;
  fontSize?: number;
  style?: React.CSSProperties;
}

/**
 * TrackingReveal — Preset 4: Tracking Expansion/Compression Reveal
 * Letter-spacing compresses 0.38em -> 0.04em with blur(6px -> 0)
 * over ~0.65s for sleek chapter and dossier titles.
 */
export const TrackingReveal: React.FC<TrackingRevealProps> = ({
  text,
  delayFrames = 0,
  startLetterSpacing = 0.38,
  endLetterSpacing = 0.04,
  color = "#FFFFFF",
  fontFamily = "'JetBrains Mono', monospace",
  fontSize = 32,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: springConfig.silkySettle,
  });

  const letterSpacingEm = interpolate(
    p,
    [0, 1],
    [startLetterSpacing, endLetterSpacing]
  );
  const blurPx = interpolate(p, [0, 0.7], [6, 0], { extrapolateRight: "clamp" });
  const opacity = interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        fontFamily,
        fontSize,
        fontWeight: 700,
        color,
        letterSpacing: `${letterSpacingEm}em`,
        filter: `blur(${blurPx}px)`,
        opacity,
        textTransform: "uppercase",
        textAlign: "center",
        textShadow: "0 4px 18px rgba(0,0,0,0.85)",
        willChange: "letter-spacing, filter, opacity",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

