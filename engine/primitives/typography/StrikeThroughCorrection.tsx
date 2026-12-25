import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface StrikeThroughCorrectionProps {
  mythText: string;
  truthText: string;
  strikeDelayFrames?: number; // default 14
  strikeDurationFrames?: number; // default 12
  strikeColor?: string; // default #E63946
  truthColor?: string; // default #D4AF37
  mythColor?: string; // default rgba(255,255,255,0.45)
  fontSize?: number;
  style?: React.CSSProperties;
}

/**
 * StrikeThroughCorrection — Preset 6: Strike-Through Myth Correction
 * Old myth phrase appears -> crimson bar strikes across (scaleX 0 -> 1 in 12f)
 * -> true fact slams directly below.
 */
export const StrikeThroughCorrection: React.FC<StrikeThroughCorrectionProps> = ({
  mythText,
  truthText,
  strikeDelayFrames = 14,
  strikeDurationFrames = 12,
  strikeColor = "#E63946",
  truthColor = "#D4AF37",
  mythColor = "rgba(255,255,255,0.45)",
  fontSize = 54,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strike bar progress
  const strikeProgress = Math.min(
    1,
    Math.max(0, (frame - strikeDelayFrames) / strikeDurationFrames)
  );

  // Truth text entrance (drops after strike completes)
  const truthSpring = spring({
    frame: Math.max(0, frame - (strikeDelayFrames + strikeDurationFrames)),
    fps,
    config: springConfig.fluidEntrance,
  });
  const truthY = interpolate(truthSpring, [0, 1], [35, 0]);
  const truthOpacity = interpolate(truthSpring, [0, 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        textAlign: "center",
        ...style,
      }}
    >
      {/* Myth Text with Crimson Strike Bar */}
      <div
        style={{
          position: "relative",
          display: "inline-block",
          fontFamily: "'Inter', sans-serif",
          fontSize: fontSize * 0.75,
          fontWeight: 700,
          color: mythColor,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {mythText}

        {/* Animated Strike Bar */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "-4%",
            width: "108%",
            height: 5,
            backgroundColor: strikeColor,
            transform: `scaleX(${strikeProgress}) translateY(-50%)`,
            transformOrigin: "left center",
            borderRadius: 3,
            boxShadow: `0 0 16px ${strikeColor}`,
          }}
        />
      </div>

      {/* Truth Fact Slam */}
      <div
        style={{
          fontFamily: "'Anton', sans-serif",
          fontSize,
          fontWeight: 900,
          color: truthColor,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          lineHeight: 1.05,
          transform: `translateY(${truthY}px)`,
          opacity: truthOpacity,
          textShadow: `0 0 35px ${truthColor}66, 0 8px 24px rgba(0,0,0,0.9)`,
        }}
      >
        {truthText}
      </div>
    </div>
  );
};

