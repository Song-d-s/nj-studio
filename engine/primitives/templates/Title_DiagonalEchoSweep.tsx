import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export interface Title_DiagonalEchoSweepProps {
  brandText?: string;
  canvasBg?: string;
  highlightBg?: string;
  highlightText?: string;
}

/**
 * Title_DiagonalEchoSweep — 9:16 / 16:9 (3.0s = 90 frames)
 * 5 giant diagonally tilted (-12deg) repeated text rows sweep across frame
 * with center row highlighted in #111214 + #D4AF37.
 * Cleared Fonts: Anton
 * Palette: Warm Archival Paper / Swiss Brutalist Light Paper
 */
export const Title_DiagonalEchoSweep: React.FC<Title_DiagonalEchoSweepProps> = ({
  brandText = "NJ STUDIO",
  canvasBg = "#F5F3EE",
  highlightBg = "#111214",
  highlightText = "#D4AF37",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sweeping motion: 2.8s oscillation or smooth glide
  const cycle = (frame / fps) * (Math.PI * 2 / 2.8);
  const translateX = interpolate(Math.sin(cycle), [-1, 1], [-45, 30]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: canvasBg,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          transform: `rotate(-12deg) translateX(${translateX}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          userSelect: "none",
        }}
      >
        {/* Row 1: Outer top echo */}
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(46px, 10vw, 100px)",
            color: "rgba(0, 0, 0, 0.12)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 0.9,
          }}
        >
          {brandText}
        </span>

        {/* Row 2: Near top echo */}
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(46px, 10vw, 100px)",
            color: "rgba(0, 0, 0, 0.32)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 0.9,
          }}
        >
          {brandText}
        </span>

        {/* Row 3: Hero Center Highlighted Row */}
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(52px, 11vw, 115px)",
            backgroundColor: highlightBg,
            color: highlightText,
            padding: "8px 36px",
            borderRadius: 6,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            lineHeight: 0.95,
            boxShadow: "0 14px 34px rgba(0, 0, 0, 0.28)",
          }}
        >
          {brandText}
        </span>

        {/* Row 4: Near bottom echo */}
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(46px, 10vw, 100px)",
            color: "rgba(0, 0, 0, 0.32)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 0.9,
          }}
        >
          {brandText}
        </span>

        {/* Row 5: Outer bottom echo */}
        <span
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(46px, 10vw, 100px)",
            color: "rgba(0, 0, 0, 0.12)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            lineHeight: 0.9,
          }}
        >
          {brandText}
        </span>
      </div>
    </div>
  );
};

