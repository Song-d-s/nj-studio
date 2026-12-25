import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface Title_3DWordWheelDrumProps {
  prefix?: string;
  words?: string[];
  durationPerWord?: number; // frames per word (default 25 frames)
  textColor?: string;
  prefixColor?: string;
  activeColor?: string;
  fontSize?: number;
  stylePack?: StylePackId;
}

/**
 * Title_3DWordWheelDrum — 9:16 / 16:9 (5.0s = 150 frames)
 * Static left prefix ("NJ builds •") beside a vertical 3D cylindrical
 * word drum rotating smoothly through 6-10 terms with top/bottom gradient mask fade.
 */
export const Title_3DWordWheelDrum: React.FC<Title_3DWordWheelDrumProps> = ({
  prefix = "NJ BUILDS •",
  words = [
    "VIRAL HOOKS",
    "INVESTIGATIVE DOSSIERS",
    "3D DATA CHARTS",
    "TACTILE UI DEMOS",
    "KINETIC REELS",
    "PRO TRANSITIONS",
  ],
  durationPerWord = 25,
  textColor,
  prefixColor,
  activeColor,
  fontSize = 72,
  stylePack = "Velvet3DCarouselStage",
}) => {
  const pack = getStylePack(stylePack);
  const activeTextColor = textColor || pack.palette.muted;
  const activePrefixColor = prefixColor || pack.palette.accentPrimary;
  const activeHighlightColor = activeColor || pack.palette.accentSecondary;

  const frame = useCurrentFrame();
  const lineHeight = fontSize * 1.35;
  const totalWords = words.length;

  // Stepped spring roll through words
  const rawProgress = frame / durationPerWord;
  const currentStep = Math.min(totalWords - 1, Math.floor(rawProgress));
  const subProgress = Math.min(1, rawProgress - currentStep);

  // Smooth ease-out roll for each step
  const stepRoll = interpolate(
    subProgress,
    [0, 0.35, 1],
    [0, 0.85, 1],
    { extrapolateRight: "clamp" }
  );

  const totalY = -(currentStep + stepRoll) * lineHeight;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(ellipse at 50% 50%, #171c2b 0%, #08090d 85%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        padding: "0 60px",
      }}
    >
      {/* Background ambient lighting */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,175,55,0.12) 0%, transparent 70%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />

      {/* Static Left Prefix */}
      <div
        style={{
          fontFamily: `'${pack.typography.mono}', monospace`,
          fontSize: fontSize * 0.45,
          fontWeight: 700,
          letterSpacing: "0.15em",
          color: activePrefixColor,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          textShadow: `0 0 20px ${activePrefixColor}66`,
        }}
      >
        {prefix}
      </div>

      {/* Vertical 3D Cylindrical Word Drum Window */}
      <div
        style={{
          height: lineHeight * 3,
          overflow: "hidden",
          position: "relative",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 32%, black 68%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 32%, black 68%, transparent 100%)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            transform: `translateY(${totalY + lineHeight}px)`,
            display: "flex",
            flexDirection: "column",
            transition: "transform 0s",
          }}
        >
          {words.map((w, i) => {
            const isActive = i === currentStep;
            return (
              <div
                key={i}
                style={{
                  height: lineHeight,
                  lineHeight: `${lineHeight}px`,
                  fontFamily: `'${pack.typography.headline}', sans-serif`,
                  fontSize,
                  letterSpacing: "0.04em",
                  color: isActive ? activeHighlightColor : activeTextColor,
                  opacity: isActive ? 1.0 : 0.45,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  filter: isActive ? "blur(0px)" : "blur(1.5px)",
                  textShadow: isActive
                    ? "0 4px 20px rgba(0,0,0,0.8), 0 0 35px rgba(255,255,255,0.4)"
                    : "none",
                  transform: isActive ? "scale(1.05)" : "scale(0.95)",
                  transformOrigin: "left center",
                  transition: "color 0.15s, opacity 0.15s",
                }}
              >
                {w}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

