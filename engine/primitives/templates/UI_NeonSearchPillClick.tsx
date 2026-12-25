import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface UI_NeonSearchPillClickProps {
  searchQuery?: string;
  pillWidth?: number;
  neonColor?: string;
  subLabel?: string;
}

/**
 * UI_NeonSearchPillClick — 16:9 / 9:16 (4.0s = 120 frames)
 * Deep indigo #09061A; glowing neon-rimmed search pill slides in,
 * types query with human jitter, cursor glides on quadratic Bézier and clicks.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Cyber HUD & Radar / Apple Liquid Glass
 */
export const UI_NeonSearchPillClick: React.FC<UI_NeonSearchPillClickProps> = ({
  searchQuery = "ZeroDay Lore #003",
  pillWidth = 520,
  neonColor = "#A855F7",
  subLabel = "ENCRYPTED QUERY TERMINAL",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pill entrance slide
  const pillSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const pillY = interpolate(pillSpring, [0, 1], [60, 0]);
  const pillOpacity = interpolate(pillSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Typewriter effect starts at frame 15
  const typeStart = 15;
  const charsRevealed = Math.max(
    0,
    Math.min(searchQuery.length, Math.floor((frame - typeStart) / 2))
  );
  const currentText = searchQuery.slice(0, charsRevealed);
  const showCursor = frame % 16 < 8;

  // Bézier Cursor glide to search button: from (x: 120, y: 160) to search icon at frame 65
  const cursorStart = 45;
  const cursorDuration = 25;
  const cursorT = Math.max(0, Math.min(1, (frame - cursorStart) / cursorDuration));
  // Quadratic bezier: P0=(180, 220), P1=(80, 40), P2=(pillWidth/2 - 28, 0)
  const cX = (1 - cursorT) * (1 - cursorT) * 180 + 2 * (1 - cursorT) * cursorT * 80 + cursorT * cursorT * 220;
  const cY = (1 - cursorT) * (1 - cursorT) * 160 + 2 * (1 - cursorT) * cursorT * 30 + cursorT * cursorT * 0;

  // Click pulse at frame 70
  const isClick = frame >= 70 && frame <= 78;
  const clickScale = isClick ? 0.92 : 1.0;

  // Expanding ripple after click
  const rippleProgress = frame >= 70 ? Math.min(1, (frame - 70) / 22) : 0;
  const rippleScale = interpolate(rippleProgress, [0, 1], [0.3, 2.6]);
  const rippleOpacity = interpolate(rippleProgress, [0, 1], [0.8, 0]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#09061A",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px",
      }}
    >
      {/* Sub-label above */}
      {subLabel && (
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(10px, 1.8vw, 15px)",
            color: "#C084FC",
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            marginBottom: 24,
            opacity: pillOpacity,
          }}
        >
          {subLabel}
        </div>
      )}

      {/* Glowing Neon Search Pill */}
      <div
        style={{
          width: "100%",
          maxWidth: pillWidth,
          padding: "16px 28px",
          borderRadius: 9999,
          backgroundColor: "#120D2E",
          border: `1.5px solid ${neonColor}`,
          boxShadow: `0 0 35px ${neonColor}70, inset 0 0 16px ${neonColor}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `translateY(${pillY}px)`,
          opacity: pillOpacity,
          position: "relative",
        }}
      >
        {/* Search Input Text */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: "clamp(14px, 2.6vw, 22px)",
            color: "#FFFFFF",
            minHeight: 28,
          }}
        >
          <span>{currentText}</span>
          {showCursor && (
            <span style={{ color: neonColor, marginLeft: 2, fontWeight: 300 }}>
              |
            </span>
          )}
        </div>

        {/* Magnifying Glass Search Button */}
        <div
          style={{
            position: "relative",
            width: 44,
            height: 44,
            borderRadius: "50%",
            backgroundColor: neonColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${clickScale})`,
            boxShadow: `0 0 16px ${neonColor}`,
          }}
        >
          {/* Ripple Ring */}
          {rippleProgress > 0 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `2px solid ${neonColor}`,
                transform: `scale(${rippleScale})`,
                opacity: rippleOpacity,
                pointerEvents: "none",
              }}
            />
          )}

          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle
              cx="11"
              cy="11"
              r="7"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <path
              d="M20 20L16 16"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* SVG Bézier Cursor */}
      {frame >= cursorStart && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(${cX}px, ${cY}px)`,
            zIndex: 30,
            pointerEvents: "none",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 3L18 13L11 14.5L8 21L4 3Z"
              fill="#FFFFFF"
              stroke="#09061A"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

