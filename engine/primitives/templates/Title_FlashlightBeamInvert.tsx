import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export interface Title_FlashlightBeamInvertProps {
  topLabel?: string;
  headline?: string;
  subheadline?: string;
  canvasBg?: string;
}

/**
 * Title_FlashlightBeamInvert — 16:9 / 9:16 (4.0s = 120 frames)
 * Crisp white/cream canvas where a sweeping dark-indigo volumetric cone inverts
 * and reveals centered typography via mix-blend-difference.
 * Cleared Fonts: Anton, JetBrains Mono
 * Palette: Swiss Brutalist Light Paper
 */
export const Title_FlashlightBeamInvert: React.FC<Title_FlashlightBeamInvertProps> = ({
  topLabel = "PRIMARY DOSSIER",
  headline = "ZERODAY LORE",
  subheadline = "CASE FILE #004",
  canvasBg = "#F8FAFC",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sweeping beam progress: 3.4s cycle
  const cycle = (frame / fps) * (Math.PI * 2 / 3.4);
  const beamX = interpolate(Math.sin(cycle), [-1, 1], [-90, 25]);
  const beamRot = interpolate(Math.sin(cycle), [-1, 1], [-14, -4]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: canvasBg,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Volumetric Dark Beam Sweep */}
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: `${beamX}%`,
          width: "120%",
          height: "130%",
          background: "linear-gradient(to right, #1E1B4B 0%, #312E81 60%, transparent 100%)",
          transform: `rotate(${beamRot}deg)`,
          clipPath: "polygon(0 42%, 100% 0, 100% 100%, 0 58%)",
          filter: "blur(4px)",
          opacity: 0.98,
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Centered Typography with mix-blend-difference */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          mixBlendMode: "difference",
          padding: "0 30px",
          userSelect: "none",
        }}
      >
        {topLabel && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(12px, 2.2vw, 20px)",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              marginBottom: 12,
            }}
          >
            {topLabel}
          </div>
        )}
        <div
          style={{
            fontFamily: "'Anton', sans-serif",
            fontSize: "clamp(48px, 11vw, 110px)",
            lineHeight: 0.98,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "#FFFFFF",
          }}
        >
          {headline}
        </div>
        {subheadline && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "clamp(13px, 2.4vw, 22px)",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              marginTop: 16,
            }}
          >
            {subheadline}
          </div>
        )}
      </div>
    </div>
  );
};

