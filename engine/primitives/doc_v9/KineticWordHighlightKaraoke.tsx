import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #42 KINETIC WORD HIGHLIGHT KARAOKE
// Location: .\engine\primitives\doc_v9\KineticWordHighlightKaraoke.tsx
// ============================================================================

export interface KineticWordHighlightKaraokeProps {
  sentence?: string;
  accentWord?: string;
  theme?: "claude_light" | "obsidian_dark";
  startFrame?: number;
}

export const KineticWordHighlightKaraoke: React.FC<KineticWordHighlightKaraokeProps> = ({
  sentence = "One single private contractor now controls the real time search layer.",
  accentWord = "controls",
  theme = "obsidian_dark",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const words = stripBannedDashes(sentence).split(/\s+/);
  const progress = aeExpoOut(Math.min(1, rel / Math.max(16, durationInFrames - 4)));
  const activeCount = Math.max(1, Math.round(words.length * progress));
  const isLight = theme === "claude_light";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#07090F",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 56px 360px" : "80px 180px",
      }}
    >
      <Img
        src={getV9AssetSrc(isLight ? "claude_warm_alabaster_editorial_canvas" : "aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: 1380,
          display: "flex",
          flexWrap: "wrap",
          gap: "12px 18px",
          transform: `translateY(${((1 - progress) * 14).toFixed(1)}px)`,
        }}
      >
        {words.map((word, idx) => {
          const lit = idx < activeCount;
          const isAccent = word.toLowerCase().includes(accentWord.toLowerCase());
          const color = !lit
            ? isLight
              ? "rgba(24,23,21,0.28)"
              : "rgba(245,247,250,0.26)"
            : isAccent
            ? "#FF3B1D"
            : isLight
            ? "#181715"
            : "#F5F7FA";

          return (
            <span
              key={idx}
              style={{
                fontFamily: isLight ? "'Playfair Display', Georgia, serif" : "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 54 : 68,
                lineHeight: 1.15,
                color,
                textShadow: lit && isAccent ? "0 0 28px rgba(255,59,29,0.5)" : "none",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
