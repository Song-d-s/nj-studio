import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Collage_7PhotoRedPosterProps {
  words?: string[];
  posterColor?: string;
}

/**
 * Collage_7PhotoRedPoster — 9:16 (3.0s = 90 frames)
 * 7 tiled vertical film-strip photos rapid-popping into a 3-column grid
 * behind massive stacked crimson Anton poster typography (MAKE / IT / POP).
 * Cleared Fonts: Anton, JetBrains Mono
 * Palette: Noir Crimson / Retro Halftone & Paper
 */
export const Collage_7PhotoRedPoster: React.FC<Collage_7PhotoRedPosterProps> = ({
  words = ["MAKE", "IT", "POP"],
  posterColor = "#DC2626",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 7 photo blocks in 3 columns
  const delays = [0, 3, 6, 9, 12, 15, 18];

  // Foreground words slam (frame 20)
  const textSpring = spring({
    frame: frame - 20,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const textScale = interpolate(textSpring, [0, 1], [1.35, 1.0]);
  const textOpacity = interpolate(textSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#18181B",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* 3-Column Tiled Masonry / Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 6,
          padding: 8,
          opacity: 0.65,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const spr = spring({
            frame: frame - delays[i],
            fps,
            config: springConfig.snappyOvershoot,
          });
          const op = interpolate(spr, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
          const sc = interpolate(spr, [0, 1], [0.85, 1]);

          const bgGrades = [
            "linear-gradient(135deg, #334155, #1E293B)",
            "linear-gradient(135deg, #475569, #0F172A)",
            "linear-gradient(135deg, #3F3F46, #18181B)",
            "linear-gradient(135deg, #27272A, #09090B)",
            "linear-gradient(135deg, #475569, #1E293B)",
            "linear-gradient(135deg, #334155, #0F172A)",
            "linear-gradient(135deg, #52525B, #18181B)",
          ];

          return (
            <div
              key={i}
              style={{
                borderRadius: 4,
                background: bgGrades[i % bgGrades.length],
                transform: `scale(${sc})`,
                opacity: op,
                minHeight: i % 2 === 0 ? 220 : 180,
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            />
          );
        })}
      </div>

      {/* Massive Stacked Crimson Poster Typography */}
      <div
        style={{
          position: "relative",
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          lineHeight: 0.88,
          transform: `scale(${textScale})`,
          opacity: textOpacity,
          userSelect: "none",
        }}
      >
        {words.map((w, idx) => (
          <span
            key={idx}
            style={{
              fontFamily: "'Anton', sans-serif",
              fontSize: "clamp(80px, 22vw, 210px)",
              color: posterColor,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              textShadow:
                "0 6px 20px rgba(0, 0, 0, 0.9), 0 0 45px rgba(220, 38, 38, 0.55)",
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

