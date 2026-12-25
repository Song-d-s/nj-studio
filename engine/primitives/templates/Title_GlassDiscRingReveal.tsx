import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Title_GlassDiscRingRevealProps {
  headline?: string;
  subheadline?: string;
  discSize?: number;
}

/**
 * Title_GlassDiscRingReveal — 9:16 (4.0s = 120 frames)
 * Pitch-black #040508; luminous cyan-violet-crimson gradient halo ring tilts
 * from rotateX(72deg -> 18deg) expanding around centered typography.
 * Cleared Fonts: Inter, Anton
 * Palette: Cyber HUD & Radar / Apple Liquid Glass
 */
export const Title_GlassDiscRingReveal: React.FC<Title_GlassDiscRingRevealProps> = ({
  headline = "NJ SYSTEM",
  subheadline = "DETERMINISTIC COMPOSITOR",
  discSize = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 3D Disc Tilt animation
  const discSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const rotateX = interpolate(discSpring, [0, 1], [72, 18]);
  const scale = interpolate(discSpring, [0, 1], [0.4, 1.0]);
  const discOpacity = interpolate(discSpring, [0, 0.4], [0.2, 1], {
    extrapolateRight: "clamp",
  });

  // Text pop slightly delayed (frame 8)
  const textSpring = spring({
    frame: frame - 8,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const textScale = interpolate(textSpring, [0, 1], [0.85, 1.0]);
  const textOpacity = interpolate(textSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Continuous subtle rotation
  const spinZ = frame * 0.4;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#040508",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 800,
      }}
    >
      {/* 3D Tilted Gradient Halo Disc */}
      <div
        style={{
          width: discSize,
          height: discSize,
          borderRadius: "50%",
          transform: `rotateX(${rotateX}deg) rotateZ(${spinZ}deg) scale(${scale})`,
          opacity: discOpacity,
          border: "4px solid transparent",
          background:
            "linear-gradient(#040508, #040508) padding-box, linear-gradient(135deg, #38BDF8, #A855F7, #E63946) border-box",
          boxShadow:
            "0 0 50px rgba(168, 85, 247, 0.45), 0 0 90px rgba(56, 189, 248, 0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
        }}
      />

      {/* Centered Typography */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          transform: `scale(${textScale})`,
          opacity: textOpacity,
          padding: "0 30px",
        }}
      >
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(42px, 9.5vw, 96px)",
            color: "#FFFFFF",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            lineHeight: 1.0,
            textShadow: "0 0 35px rgba(255, 255, 255, 0.35)",
          }}
        >
          {headline}
        </div>
        {subheadline && (
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "clamp(12px, 2.4vw, 20px)",
              fontWeight: 700,
              color: "#38BDF8",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              marginTop: 12,
            }}
          >
            {subheadline}
          </div>
        )}
      </div>
    </div>
  );
};

