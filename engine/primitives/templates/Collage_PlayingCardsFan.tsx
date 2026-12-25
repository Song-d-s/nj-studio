import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Collage_PlayingCardsFanProps {
  keyword?: string;
  subheadline?: string;
}

/**
 * Collage_PlayingCardsFan — 16:9 / 9:16 (4.0s = 120 frames)
 * 3 ornate vintage playing cards on warm linen cloth slide & fan open (±14deg)
 * with realistic drop shadows revealing bold serif keyword underneath.
 * Cleared Fonts: Playfair Display, Inter, JetBrains Mono
 * Palette: Warm Archival Paper / Swiss Brutalist Light Paper
 */
export const Collage_PlayingCardsFan: React.FC<Collage_PlayingCardsFanProps> = ({
  keyword = "AMBITION",
  subheadline = "THE STRATEGIC GAMBIT",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cards fanning open animation
  const fanSpring = spring({
    frame,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const leftX = interpolate(fanSpring, [0, 1], [0, -75]);
  const leftRot = interpolate(fanSpring, [0, 1], [0, -14]);
  const rightX = interpolate(fanSpring, [0, 1], [0, 75]);
  const rightRot = interpolate(fanSpring, [0, 1], [0, 14]);

  // Keyword reveal after cards fan
  const keySpring = spring({
    frame: frame - 15,
    fps,
    config: springConfig.fluidEntrance,
  });
  const keyOpacity = interpolate(keySpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });
  const keyY = interpolate(keySpring, [0, 1], [20, 0]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#D6CCB8",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 24px",
      }}
    >
      {/* Cards Fan Container */}
      <div
        style={{
          position: "relative",
          width: 140,
          height: 200,
          marginBottom: 36,
        }}
      >
        {/* Left Card: Ace of Spades */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 14,
            backgroundColor: "#3D2E1E",
            border: "2px solid #D4AF37",
            boxShadow: "0 14px 34px rgba(0, 0, 0, 0.35)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transformOrigin: "bottom center",
            transform: `translateX(${leftX}px) rotate(${leftRot}deg)`,
            zIndex: 10,
          }}
        >
          <span style={{ fontSize: 24, color: "#D4AF37" }}>♠</span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 16,
              color: "#D4AF37",
              marginTop: 4,
            }}
          >
            A♠
          </span>
        </div>

        {/* Right Card: King of Diamonds */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 14,
            backgroundColor: "#3D2E1E",
            border: "2px solid #D4AF37",
            boxShadow: "0 14px 34px rgba(0, 0, 0, 0.35)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transformOrigin: "bottom center",
            transform: `translateX(${rightX}px) rotate(${rightRot}deg)`,
            zIndex: 10,
          }}
        >
          <span style={{ fontSize: 24, color: "#D4AF37" }}>♦</span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 16,
              color: "#D4AF37",
              marginTop: 4,
            }}
          >
            K♦
          </span>
        </div>

        {/* Center Card: NJ Sovereign */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 14,
            backgroundColor: "#261C12",
            border: "2.5px solid #F6E095",
            boxShadow: "0 18px 45px rgba(0, 0, 0, 0.5)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 15,
          }}
        >
          <span
            style={{
              fontFamily: "'Playfair Display', serif",
              fontStyle: "italic",
              fontWeight: 800,
              fontSize: 32,
              color: "#F6E095",
            }}
          >
            NJ
          </span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.2em",
              color: "#D4AF37",
              marginTop: 4,
            }}
          >
            STUDIO
          </span>
        </div>
      </div>

      {/* Revealed Keyword Underneath */}
      <div
        style={{
          textAlign: "center",
          opacity: keyOpacity,
          transform: `translateY(${keyY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: "clamp(32px, 7vw, 68px)",
            letterSpacing: "0.25em",
            color: "#261C12",
            textTransform: "uppercase",
          }}
        >
          {keyword}
        </div>
        {subheadline && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(10px, 2vw, 15px)",
              color: "#6B5840",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginTop: 8,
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

