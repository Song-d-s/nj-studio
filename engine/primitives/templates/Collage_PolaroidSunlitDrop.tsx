import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Collage_PolaroidSunlitDropProps {
  exhibitNumber?: string;
  caption?: string;
  imageNode?: React.ReactNode;
}

/**
 * Collage_PolaroidSunlitDrop — 9:16 (3.0s = 90 frames)
 * Halftone teal sunlit wall; Polaroid frame drops from y: -90px with
 * rotate(-18deg -> 3deg) spring bounce and soft multi-layer drop shadow.
 * Cleared Fonts: Inter, Caveat, JetBrains Mono
 * Palette: Retro Halftone & Paper Collage / Swiss Brutalist Light Paper
 */
export const Collage_PolaroidSunlitDrop: React.FC<Collage_PolaroidSunlitDropProps> = ({
  exhibitNumber = "EXHIBIT #01",
  caption = "Critical Server Log Snapshot",
  imageNode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Polaroid drop spring
  const dropSpring = spring({
    frame,
    fps,
    config: springConfig.snappyOvershoot,
  });
  const translateY = interpolate(dropSpring, [0, 1], [-140, 0]);
  const rotate = interpolate(dropSpring, [0, 1], [-18, 3]);
  const scale = interpolate(dropSpring, [0, 1], [1.2, 1.0]);
  const opacity = interpolate(dropSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle at 30% 25%, #2DD4BF 0%, #0F4C5C 70%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      {/* Sunlit Shadow effect */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: "-10%",
          width: "80%",
          height: "80%",
          background: "radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 60%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />

      {/* Polaroid Frame */}
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          backgroundColor: "#FFFFFF",
          padding: "18px 18px 42px 18px",
          borderRadius: 4,
          boxShadow:
            "0 24px 60px rgba(0, 0, 0, 0.45), 0 8px 16px rgba(0, 0, 0, 0.25)",
          transform: `translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
          opacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Photo Image Area */}
        <div
          style={{
            width: "100%",
            height: 380,
            borderRadius: 2,
            background: "linear-gradient(135deg, #1E293B, #0F172A)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {imageNode || (
            <div style={{ textAlign: "center", padding: 20 }}>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#2DD4BF",
                  letterSpacing: "0.2em",
                  marginBottom: 8,
                }}
              >
                {exhibitNumber}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 12,
                  color: "#94A3B8",
                  maxWidth: 240,
                }}
              >
                TIMESTAMPED ARCHIVE EVIDENCE
              </div>
            </div>
          )}
        </div>

        {/* Handwritten Style Caption */}
        <div
          style={{
            fontFamily: "'Caveat', cursive, sans-serif",
            fontSize: "clamp(22px, 4.5vw, 32px)",
            color: "#1E293B",
            marginTop: 18,
            textAlign: "center",
          }}
        >
          {caption}
        </div>
      </div>
    </div>
  );
};

