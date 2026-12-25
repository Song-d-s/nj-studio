import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Title_DoorwayFloorBeamProps {
  headline?: string;
  subheadline?: string;
  doorLightColor?: string;
}

/**
 * Title_DoorwayFloorBeam — 16:9 / 9:16 (4.0s = 120 frames)
 * Dark wall opens glowing doorway casting golden trapezoid light onto floor
 * with perspective-skewed rotateX(62deg) title sliding forward.
 * Cleared Fonts: Anton, JetBrains Mono
 * Palette: Obsidian & Gold
 */
export const Title_DoorwayFloorBeam: React.FC<Title_DoorwayFloorBeamProps> = ({
  headline = "UNSEALED",
  subheadline = "COURT EXHIBIT A-12",
  doorLightColor = "#F59E0B",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Door opening animation
  const doorSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const doorScaleX = interpolate(doorSpring, [0, 1], [0.04, 1.0]);
  const doorOpacity = interpolate(doorSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Perspective floor text slide: starts at frame 10
  const floorSpring = spring({
    frame: frame - 10,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const textTranslateY = interpolate(floorSpring, [0, 1], [80, 0]);
  const textOpacity = interpolate(floorSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#090D16",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Wall & Glowing Door */}
      <div
        style={{
          width: 80,
          height: 160,
          backgroundColor: "#FFF7D6",
          transformOrigin: "center center",
          transform: `scaleX(${doorScaleX})`,
          opacity: doorOpacity,
          boxShadow: `0 0 60px ${doorLightColor}, 0 0 120px ${doorLightColor}80`,
          position: "relative",
          zIndex: 10,
          borderRadius: 2,
        }}
      />

      {/* Trapezoidal Floor Light Beam */}
      <div
        style={{
          width: "100%",
          maxWidth: 900,
          height: 380,
          marginTop: -4,
          background: `linear-gradient(to bottom, ${doorLightColor}E6 0%, ${doorLightColor}22 80%, transparent 100%)`,
          clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)",
          filter: "blur(2px)",
          opacity: doorOpacity,
          position: "relative",
          zIndex: 5,
        }}
      />

      {/* Perspective Skewed Floor Typography */}
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          zIndex: 15,
          textAlign: "center",
          perspective: 320,
          transformStyle: "preserve-3d",
          opacity: textOpacity,
        }}
      >
        <div
          style={{
            transform: `rotateX(58deg) translateY(${textTranslateY}px)`,
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(56px, 12vw, 120px)",
            color: "#090D16",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            lineHeight: 0.9,
            textShadow: "0 1px 2px rgba(255,255,255,0.4)",
          }}
        >
          {headline}
        </div>
        {subheadline && (
          <div
            style={{
              transform: "rotateX(58deg)",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(12px, 2.2vw, 20px)",
              color: "#3D2B05",
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              marginTop: 10,
              fontWeight: 700,
            }}
          >
            {subheadline}
          </div>
        )}
      </div>
    </div>
  );
};

