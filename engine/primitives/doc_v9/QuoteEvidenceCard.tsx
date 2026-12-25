import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { Highlight } from "@remotion/rough-notation";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #30 QUOTE EVIDENCE CARD
// Location: .\engine\primitives\doc_v9\QuoteEvidenceCard.tsx
// ============================================================================

export interface QuoteEvidenceCardProps {
  quoteBefore?: string;
  highlightedPhrase?: string;
  quoteAfter?: string;
  attribution?: string;
  theme?: "claude_light" | "obsidian_dark";
  startFrame?: number;
}

export const QuoteEvidenceCard: React.FC<QuoteEvidenceCardProps> = ({
  quoteBefore = "The system connects ",
  highlightedPhrase = "near real time visibility",
  quoteAfter = " across every federal case file.",
  attribution = "SAM.GOV JUSTIFICATION MEMO",
  theme = "claude_light",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 16));
  const hlP = aeExpoOut(Math.max(0, Math.min(1, (rel - 8) / 16)));
  const isLight = theme === "claude_light";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#080A10",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 64px 360px" : "80px 160px",
      }}
    >
      <Img
        src={getV9AssetSrc(isLight ? "claude_warm_alabaster_editorial_canvas" : "aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: 1320,
          opacity: p,
          transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: isVertical ? 110 : 140,
            lineHeight: 0.6,
            color: isLight ? "#D97757" : "#FF3B1D",
            marginBottom: 20,
          }}
        >
          “
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: isVertical ? 44 : 58,
            lineHeight: 1.28,
            color: isLight ? "#181715" : "#F5F7FA",
          }}
        >
          {stripBannedDashes(quoteBefore)}
          <Highlight progress={hlP} color={isLight ? "#FFE600" : "#FF3B1D"} padding={{ top: 4, right: 4, bottom: 4, left: 4 }} seed={11}>
            <span>{stripBannedDashes(highlightedPhrase)}</span>
          </Highlight>
          {stripBannedDashes(quoteAfter)}
        </div>

        <div
          style={{
            marginTop: 34,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: 18,
            letterSpacing: "0.18em",
            color: isLight ? "#6A6358" : "#9BA6B8",
          }}
        >
          {stripBannedDashes(attribution)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
