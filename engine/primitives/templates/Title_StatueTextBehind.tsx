import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface Title_StatueTextBehindProps {
  headline?: string;
  subheadline?: string;
  sunDiscColor?: string;
  sunDiscRadius?: number;
  textColor?: string;
  accentColor?: string;
  statueFill?: string;
  statueAccent?: string;
  customStatueSvg?: React.ReactNode;
  stylePack?: StylePackId;
}

/**
 * Title_StatueTextBehind — 9:16 / 16:9 (4.0s = 120 frames)
 * Layer 1: Dark Obsidian (#090A0E) + Crimson Sun Disc (#C1121F / #E63946)
 * Layer 2: Giant condensed white headline (scale 1.25 -> 1.0 f0-20)
 * Layer 3: Foreground cutout silhouette/statue
 * Layer 4: Drifting bottom mist/smoke
 */
export const Title_StatueTextBehind: React.FC<Title_StatueTextBehindProps> = ({
  headline = "THE TRUTH",
  subheadline = "PRIMARY INVESTIGATION",
  sunDiscColor,
  sunDiscRadius = 380,
  textColor,
  accentColor,
  statueFill = "#D6D3CD",
  statueAccent,
  customStatueSvg,
  stylePack = "ObsidianGold",
}) => {
  const pack = getStylePack(stylePack);
  const activeBg = pack.palette.bg;
  const activeText = textColor || pack.palette.ink;
  const activeAccent = accentColor || pack.palette.accentPrimary;
  const activeSun = sunDiscColor || pack.palette.accentSecondary;
  const activeStatueAccent = statueAccent || pack.palette.accentSecondary;

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance scale for headline: 1.25 -> 1.0
  const popSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const textScale = interpolate(popSpring, [0, 1], [1.25, 1.0]);
  const textBlur = interpolate(popSpring, [0, 0.7], [8, 0], {
    extrapolateRight: "clamp",
  });
  const textOpacity = interpolate(popSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Sun disc pulse
  const sunPulse = 1 + Math.sin(frame * 0.04) * 0.03;

  // Mist drift animation
  const mistShift = Math.sin(frame * 0.03) * 24;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: activeBg,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* LAYER 1: Crimson Sun Disc */}
      <div
        style={{
          width: sunDiscRadius,
          height: sunDiscRadius,
          borderRadius: "50%",
          backgroundColor: activeSun,
          position: "absolute",
          top: "42%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${sunPulse})`,
          boxShadow: `0 0 90px ${activeSun}99, 0 0 160px ${activeSun}44`,
          pointerEvents: "none",
        }}
      />

      {/* Optional Sub-headline floating above */}
      {subheadline && (
        <div
          style={{
            position: "absolute",
            top: 280,
            width: "100%",
            textAlign: "center",
            fontFamily: `'${pack.typography.mono}', monospace`,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.28em",
            color: activeAccent,
            textTransform: "uppercase",
            zIndex: 15,
            opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          {subheadline}
        </div>
      )}

      {/* LAYER 2: Giant Headline Behind Subject */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          fontFamily: `'${pack.typography.headline}', sans-serif`,
          fontSize: 160,
          fontWeight: 900,
          letterSpacing: "0.06em",
          color: activeText,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 0.9,
          transform: `scale(${textScale})`,
          filter: `blur(${textBlur}px)`,
          opacity: textOpacity,
          textShadow: "0 10px 40px rgba(0,0,0,0.8)",
          userSelect: "none",
        }}
      >
        {headline}
      </div>

      {/* LAYER 3: Foreground Cutout Statue / Silhouette */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 20,
          filter: "drop-shadow(0 20px 45px rgba(0,0,0,0.95))",
          pointerEvents: "none",
        }}
      >
        {customStatueSvg || (
          <svg
            viewBox="0 0 120 140"
            style={{
              width: 540,
              height: 630,
              display: "block",
            }}
          >
            {/* Monument Silhouette */}
            <path
              d="M60 18 C46 18 38 30 39 45 C40 56 46 64 46 72 C32 76 18 88 14 140 L106 140 C102 88 88 76 74 72 C74 64 80 56 81 45 C82 30 74 18 60 18 Z"
              fill={statueFill}
            />
            {/* Accent Ribbon */}
            <path d="M40 38 L80 38 L78 48 L42 48 Z" fill={activeStatueAccent} />
          </svg>
        )}
      </div>

      {/* LAYER 4: Drifting Bottom Mist / Atmosphere */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 380,
          background: "linear-gradient(to top, rgba(255,255,255,0.18), transparent 75%)",
          filter: "blur(18px)",
          transform: `translateX(${mistShift}px)`,
          zIndex: 30,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

