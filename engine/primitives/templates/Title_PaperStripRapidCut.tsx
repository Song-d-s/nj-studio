import React from "react";
import { useCurrentFrame } from "remotion";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface Title_PaperStripRapidCutProps {
  stripText?: string;
  subText?: string;
  stripColor?: string;
  textColor?: string;
  rotationDeg?: number;
  cutCadenceFrames?: number; // Hard-cut texture cadence (default 6 frames = 200ms)
  stylePack?: StylePackId;
}

/**
 * Title_PaperStripRapidCut — 9:16 (3.0s = 90 frames)
 * Ragged crimson torn-paper strip pinned center (rotate -1.5deg) while
 * 6 tactile studio textures hard-cut every 6 frames behind.
 */
export const Title_PaperStripRapidCut: React.FC<Title_PaperStripRapidCutProps> = ({
  stripText = "$26.3B DEFAULT",
  subText = "UNSEALED RECORD // DOCKET #001",
  stripColor,
  textColor,
  rotationDeg = -1.5,
  cutCadenceFrames = 6,
  stylePack = "TactileDeskCollage",
}) => {
  const pack = getStylePack(stylePack);
  const activeStrip = stripColor || pack.palette.accentPrimary;
  const activeText = textColor || pack.palette.ink;
  const frame = useCurrentFrame();

  // 6 Tactile Studio Textures (CSS procedural patterns)
  const textures = [
    // 0: Blueprint / Technical Grid
    "repeating-linear-gradient(0deg, #1b2a30 0px, #1b2a30 18px, #2a4049 19px), repeating-linear-gradient(90deg, #1b2a30 0px, #1b2a30 18px, #2a4049 19px)",
    // 1: Archival Kraft Paper
    "radial-gradient(circle at 45% 50%, #d6cbb8 0%, #b5a68e 100%)",
    // 2: Carbon / Slate Mat
    "repeating-linear-gradient(45deg, #18181b 0px, #18181b 8px, #27272a 9px)",
    // 3: Deep Dark Mahogany
    "linear-gradient(135deg, #3b2f2f 0%, #1c1616 100%)",
    // 4: Architectural Concrete Gray
    "radial-gradient(circle at 60% 40%, #e2e8f0 0%, #94a3b8 100%)",
    // 5: Dark Indigo Steel
    "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
  ];

  const currentTextureIdx = Math.floor(frame / cutCadenceFrames) % textures.length;
  const currentBackground = textures[currentTextureIdx];

  // Subtle paper jitter on each cut
  const cutJitter = (frame % cutCadenceFrames === 0 ? 1 : 0) * (frame % 2 === 0 ? 1 : -1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: currentBackground,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "background 0s", // Instant hard-cut
      }}
    >
      {/* Film grain noise overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-radial-gradient(circle at 50% 50%, rgba(0,0,0,0.15) 0, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 4px)",
          pointerEvents: "none",
          opacity: 0.35,
        }}
      />

      {/* Pinned Torn-Paper Strip */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          transform: `rotate(${rotationDeg + cutJitter * 0.4}deg)`,
          filter: "drop-shadow(0 20px 45px rgba(0,0,0,0.85)) drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
        }}
      >
        <div
          style={{
            backgroundColor: activeStrip,
            color: activeText,
            padding: "32px 70px",
            fontFamily: `'${pack.typography.headline}', sans-serif`,
            fontSize: 84,
            fontWeight: 900,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            clipPath:
              "polygon(2% 4%, 98% 0%, 100% 93%, 97% 99%, 4% 97%, 0% 88%, 1% 48%)",
            textAlign: "center",
            lineHeight: 1.0,
            borderLeft: "6px solid rgba(255,255,255,0.25)",
            borderRight: "6px solid rgba(0,0,0,0.3)",
          }}
        >
          {stripText}
        </div>
      </div>

      {/* Contextual Sub-label (Zero-Box Monospace) */}
      {subText && (
        <div
          style={{
            marginTop: 48,
            fontFamily: `'${pack.typography.mono}', monospace`,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: activeText,
            textTransform: "uppercase",
            textShadow: "0 4px 12px rgba(0,0,0,0.9)",
            opacity: 0.9,
            zIndex: 10,
          }}
        >
          {subText}
        </div>
      )}
    </div>
  );
};

