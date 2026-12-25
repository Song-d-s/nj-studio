import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface UI_HalftoneGlassRippleClickProps {
  promptText?: string;
  subLabel?: string;
}

/**
 * UI_HalftoneGlassRippleClick — 16:9 / 9:16 (4.0s = 120 frames)
 * Frosted glass prompt bar floating over moody gradient canyon backdrop;
 * submit click fires an expanding radial halftone dot-matrix wave (scale 0.15 -> 2.4).
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Apple Liquid Glass / Retro Halftone & Paper
 */
export const UI_HalftoneGlassRippleClick: React.FC<UI_HalftoneGlassRippleClickProps> = ({
  promptText = "Create next ZeroDay Lore dossier...",
  subLabel = "NEURAL PROMPT STAGE",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Prompt bar entrance
  const barSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const barY = interpolate(barSpring, [0, 1], [40, 0]);
  const barOpacity = interpolate(barSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Submit button click at frame 40
  const clickStart = 40;
  const isClicked = frame >= clickStart;
  const clickSpring = spring({
    frame: frame - clickStart,
    fps,
    config: springConfig.microBounce,
  });
  const btnScale = isClicked ? interpolate(clickSpring, [0, 1], [0.88, 1.0]) : 1.0;

  // Expanding Halftone Dot Ripple
  const rippleT = isClicked ? (frame - clickStart) / 35 : 0;
  const rippleScale = interpolate(Math.min(1, rippleT), [0, 1], [0.2, 2.8]);
  const rippleOpacity = interpolate(Math.min(1, rippleT), [0, 1], [0.95, 0]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #2B1810 0%, #120D0C 45%, #090A0E 100%)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 24px",
      }}
    >
      {/* Expanding Halftone Dot Matrix Ripple Wave */}
      {isClicked && (
        <div
          style={{
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            backgroundImage:
              "radial-gradient(rgba(251, 146, 60, 0.85) 2px, transparent 2px)",
            backgroundSize: "10px 10px",
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
            pointerEvents: "none",
            zIndex: 5,
          }}
        />
      )}

      {/* Sub Label */}
      {subLabel && (
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(11px, 2vw, 15px)",
            color: "#FB923C",
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            marginBottom: 20,
            opacity: barOpacity,
            zIndex: 10,
          }}
        >
          {subLabel}
        </div>
      )}

      {/* Frosted Glass Prompt Bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 540,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.22)",
          boxShadow: "0 18px 45px rgba(0, 0, 0, 0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          transform: `translateY(${barY}px)`,
          opacity: barOpacity,
          position: "relative",
          zIndex: 10,
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "clamp(13px, 2.4vw, 18px)",
            color: "#E2E8F0",
            fontWeight: 500,
          }}
        >
          {promptText}
        </span>

        {/* Action Button */}
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: "#EA580C",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${btnScale})`,
            boxShadow: "0 4px 18px rgba(234, 88, 12, 0.55)",
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 19V5M5 12L12 5L19 12"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

