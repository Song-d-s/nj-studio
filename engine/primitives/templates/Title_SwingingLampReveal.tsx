import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export interface Title_SwingingLampRevealProps {
  headline?: string;
  subheadline?: string;
  lampSwingAngle?: number;
  textColor?: string;
  lightConeColor?: string;
  bulbColor?: string;
}

/**
 * Title_SwingingLampReveal — 9:16 / 16:9 (4.0s = 120 frames)
 * Overhead pendulum bulb swings ±28deg casting radial light cone
 * that illuminates hidden headline via mix-blend-screen.
 * Cleared Fonts: Anton, Syne
 * Palettes: Obsidian & Gold, Titanium Black
 */
export const Title_SwingingLampReveal: React.FC<Title_SwingingLampRevealProps> = ({
  headline = "NJ STUDIO",
  subheadline = "EXPOSE THE MECHANISM",
  lampSwingAngle = 28,
  textColor = "#FEF08A",
  lightConeColor = "rgba(250, 204, 21, 0.40)",
  bulbColor = "#FFF5B8",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pendulum oscillation: ~2.6s cycle
  const swingProgress = (frame / fps) * (Math.PI * 2 / 2.6);
  const currentAngle = Math.sin(swingProgress) * lampSwingAngle;

  // Glow pulse
  const bulbPulse = 1 + Math.sin(frame * 0.1) * 0.08;

  // Headline subtle float
  const textDrift = Math.sin(frame * 0.04) * 4;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#050507",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Anton', sans-serif",
      }}
    >
      {/* Pendulum Rig */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          marginLeft: -160,
          width: 320,
          height: "100%",
          transformOrigin: "50% 0%",
          transform: `rotate(${currentAngle}deg)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none",
          zIndex: 20,
        }}
      >
        {/* Lamp wire */}
        <div
          style={{
            width: 3,
            height: 180,
            backgroundColor: "#4B5563",
            boxShadow: "0 0 6px rgba(0,0,0,0.8)",
          }}
        />
        {/* Lamp socket & bulb */}
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            backgroundColor: bulbColor,
            boxShadow: `0 0 ${40 * bulbPulse}px #FACC15, 0 0 ${80 * bulbPulse}px rgba(250, 204, 21, 0.6)`,
          }}
        />
        {/* Conic light cone beam */}
        <div
          style={{
            width: 720,
            height: 1200,
            marginTop: -6,
            background: `conic-gradient(from 155deg at 50% 0%, ${lightConeColor}, rgba(250,204,21,0.03) 50deg, transparent 55deg)`,
            clipPath: "polygon(48% 0, 52% 0, 100% 100%, 0 100%)",
            filter: "blur(6px)",
          }}
        />
      </div>

      {/* Hidden text illuminated by the swinging beam */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          transform: `translateY(${textDrift}px)`,
          padding: "0 40px",
        }}
      >
        <div
          style={{
            fontSize: "clamp(36px, 9vw, 92px)",
            letterSpacing: "0.08em",
            color: textColor,
            mixBlendMode: "screen",
            textTransform: "uppercase",
            lineHeight: 1.05,
            textShadow: "0 0 30px rgba(254, 240, 138, 0.45)",
          }}
        >
          {headline}
        </div>
        {subheadline && (
          <div
            style={{
              marginTop: 18,
              fontSize: "clamp(14px, 2.8vw, 26px)",
              fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: "0.22em",
              color: "#9CA3AF",
              textTransform: "uppercase",
              mixBlendMode: "screen",
            }}
          >
            {subheadline}
          </div>
        )}
      </div>

      {/* Ambient vignetting */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at center, transparent 35%, rgba(0,0,0,0.75) 100%)",
          pointerEvents: "none",
          zIndex: 30,
        }}
      />
    </div>
  );
};

