import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface SilhouetteHeroProps {
  headline?: string;
  subheadline?: string;
  heroColor?: string;
  crowdColor?: string;
  spotlightColor?: string;
  stylePack?: StylePackId;
}

/**
 * Collage_CrowdSpotlightHero — 16:9 / 9:16 (4.0s = 120 frames)
 * Layered dark silhouette crowd; bright volumetric spotlight cone sweeps across,
 * illuminating one glowing white hero silhouette while headline masks in.
 */
export const Collage_CrowdSpotlightHero: React.FC<SilhouetteHeroProps> = ({
  headline = "ONE DOMINANT PLAYER",
  subheadline = "FORECLOSING EVERY COMPETITOR",
  heroColor = "#FFFFFF",
  crowdColor = "#1E293B",
  spotlightColor = "rgba(56, 189, 248, 0.45)",
  stylePack = "SpotlightNoirInversion",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Spotlight sweep left-to-right: starts at 20% x, sweeps to 50% (hero), holds, then subtle drift
  const spotX = interpolate(
    frame,
    [0, 25, 60, durationInFrames],
    [15, 50, 50, 52],
    { extrapolateRight: "clamp" }
  );

  // Hero glow triggers once spotlight locks (around frame 25)
  const heroGlowProgress = interpolate(frame, [20, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 30%, #0c101a 0%, #050608 90%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "160px 60px 0 60px",
        boxSizing: "border-box",
      }}
    >
      {/* Top Headline Revealed with Spotlight */}
      <div style={{ textAlign: "center", zIndex: 30 }}>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.25em",
            color: "#38BDF8",
            textTransform: "uppercase",
            marginBottom: 12,
            opacity: heroGlowProgress,
          }}
        >
          {subheadline}
        </div>
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: 78,
            fontWeight: 900,
            letterSpacing: "0.04em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            opacity: heroGlowProgress,
            transform: `translateY(${interpolate(heroGlowProgress, [0, 1], [30, 0])}px)`,
            filter: `blur(${interpolate(heroGlowProgress, [0, 1], [6, 0])}px)`,
          }}
        >
          {headline}
        </div>
      </div>

      {/* Volumetric Spotlight Cone */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: `${spotX}%`,
          transform: "translateX(-50%)",
          width: 320,
          height: "100%",
          background: `conic-gradient(from 170deg at 50% 0%, ${spotlightColor}, rgba(255,255,255,0.02) 20deg, transparent 25deg)`,
          clipPath: "polygon(46% 0%, 54% 0%, 100% 100%, 0% 100%)",
          filter: "blur(18px)",
          pointerEvents: "none",
          zIndex: 10,
          opacity: 0.9,
        }}
      />

      {/* Crowd Silhouettes Container */}
      <div
        style={{
          width: "100%",
          height: 600,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 20,
          position: "relative",
          zIndex: 20,
        }}
      >
        {/* Crowd Left */}
        <div
          style={{
            width: 140,
            height: 380,
            borderRadius: "70px 70px 0 0",
            backgroundColor: crowdColor,
            opacity: 0.6,
          }}
        />
        <div
          style={{
            width: 150,
            height: 440,
            borderRadius: "75px 75px 0 0",
            backgroundColor: crowdColor,
            opacity: 0.75,
          }}
        />

        {/* Hero Silhouette Center */}
        <div
          style={{
            width: 180,
            height: 520,
            borderRadius: "90px 90px 0 0",
            backgroundColor: heroColor,
            boxShadow:
              heroGlowProgress > 0
                ? "0 0 60px rgba(255,255,255,0.9), 0 0 120px rgba(56,189,248,0.7)"
                : "none",
            transform: `scale(${interpolate(heroGlowProgress, [0, 1], [0.96, 1.04])})`,
            transition: "transform 0.2s, box-shadow 0.2s",
            zIndex: 25,
            position: "relative",
          }}
        >
          {/* Subtle Hero Branding Node */}
          <div
            style={{
              position: "absolute",
              top: 50,
              left: "50%",
              transform: "translateX(-50%)",
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: "#D4AF37",
              boxShadow: "0 0 20px #D4AF37",
            }}
          />
        </div>

        {/* Crowd Right */}
        <div
          style={{
            width: 150,
            height: 440,
            borderRadius: "75px 75px 0 0",
            backgroundColor: crowdColor,
            opacity: 0.75,
          }}
        />
        <div
          style={{
            width: 140,
            height: 380,
            borderRadius: "70px 70px 0 0",
            backgroundColor: crowdColor,
            opacity: 0.6,
          }}
        />
      </div>
    </div>
  );
};

