import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface SplitSerifContrastProps {
  sansText: string;
  serifKeyword: string;
  sansTailText?: string;
  sansColor?: string;
  serifColor?: string;
  fontSize?: number;
  staggerFrames?: number; // 6 frames later
  style?: React.CSSProperties;
}

/**
 * SplitSerifContrast — Preset 5: Split-Contrast Serif Pairing
 * Bold Anton/Inter setup line paired with an italic Playfair Display / Instrument Serif
 * keyword sliding in 6 frames later in gold or crimson accent.
 */
export const SplitSerifContrast: React.FC<SplitSerifContrastProps> = ({
  sansText,
  serifKeyword,
  sansTailText = "",
  sansColor = "#FFFFFF",
  serifColor = "#D4AF37",
  fontSize = 64,
  staggerFrames = 6,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sans entrance
  const sansSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const sansY = interpolate(sansSpring, [0, 1], [40, 0]);
  const sansOpacity = interpolate(sansSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Serif entrance staggered by 6 frames
  const serifSpring = spring({
    frame: Math.max(0, frame - staggerFrames),
    fps,
    config: springConfig.fluidEntrance,
  });
  const serifY = interpolate(serifSpring, [0, 1], [50, 0]);
  const serifOpacity = interpolate(serifSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "center",
        gap: "0.28em",
        textAlign: "center",
        lineHeight: 1.15,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: "'Anton', sans-serif",
          fontSize,
          fontWeight: 900,
          color: sansColor,
          textTransform: "uppercase",
          transform: `translateY(${sansY}px)`,
          opacity: sansOpacity,
          letterSpacing: "0.03em",
        }}
      >
        {sansText}
      </span>

      <span
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: fontSize * 1.08,
          fontStyle: "italic",
          fontWeight: 900,
          color: serifColor,
          transform: `translateY(${serifY}px)`,
          opacity: serifOpacity,
          textShadow: `0 0 25px ${serifColor}55`,
        }}
      >
        {serifKeyword}
      </span>

      {sansTailText && (
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize,
            fontWeight: 900,
            color: sansColor,
            textTransform: "uppercase",
            transform: `translateY(${sansY}px)`,
            opacity: sansOpacity,
            letterSpacing: "0.03em",
          }}
        >
          {sansTailText}
        </span>
      )}
    </div>
  );
};

