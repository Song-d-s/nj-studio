import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — CHAPTER TITLE CARD (1.6s - 2.2s ACT DIVIDER)
// Location: .\engine\primitives\doc_v9\ChapterTitleCard.tsx
// ============================================================================

export type ChapterTheme = "claude_light" | "obsidian_dark";

export interface ChapterTitleCardProps {
  actNumeral?: string;
  chapterTitle: string;
  subtitle?: string;
  theme?: ChapterTheme;
  startFrame?: number;
}

export const ChapterTitleCard: React.FC<ChapterTitleCardProps> = ({
  actNumeral = "01",
  chapterTitle,
  subtitle,
  theme = "claude_light",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const reveal = aeSnap(Math.min(1, rel / 16));
  const lineGrow = aeSnap(Math.max(0, Math.min(1, (rel - 4) / 18)));
  const isLight = theme === "claude_light";

  const bgAsset = isLight
    ? "claude_warm_alabaster_editorial_canvas"
    : "aurora_mesh_dark_satin_plate";
  const accent = isLight ? "#D97757" : "#FF3B1D";
  const inkColor = isLight ? "#1D1B18" : "#F5F7FA";
  const subColor = isLight ? "#5B564D" : "#9BA6B8";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#080A10",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc(bgAsset)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: isLight ? 0.92 : 0.85,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 72px 360px" : "80px 140px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: isVertical ? 20 : 24,
            opacity: reveal,
            transform: `translateY(${((1 - reveal) * 24).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: isVertical ? 22 : 24,
              letterSpacing: "0.24em",
              color: accent,
            }}
          >
            ACT {stripBannedDashes(actNumeral)}
          </div>

          <div
            style={{
              width: (isVertical ? 220 : 320) * lineGrow,
              height: 2.5,
              backgroundColor: accent,
              boxShadow: isLight ? "none" : `0 0 18px ${accent}`,
            }}
          />

          <div
            style={{
              fontFamily: isLight
                ? "'Playfair Display', Georgia, serif"
                : "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 68 : 88,
              lineHeight: 1.05,
              letterSpacing: isLight ? "-0.01em" : "-0.03em",
              color: inkColor,
              maxWidth: isVertical ? 880 : 1280,
            }}
          >
            {stripBannedDashes(chapterTitle)}
          </div>

          {subtitle && (
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: isVertical ? 24 : 28,
                color: subColor,
                letterSpacing: "0.02em",
                maxWidth: isVertical ? 820 : 1040,
              }}
            >
              {stripBannedDashes(subtitle)}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
