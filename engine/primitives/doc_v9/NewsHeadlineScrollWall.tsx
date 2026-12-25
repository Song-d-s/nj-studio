import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #33 NEWS HEADLINE SCROLL WALL
// Location: .\engine\primitives\doc_v9\NewsHeadlineScrollWall.tsx
// ============================================================================

export interface NewsHeadlineScrollWallProps {
  heroHeadline?: string;
  surrounding?: string[];
  startFrame?: number;
}

const DEFAULT_HEADLINES = [
  "FEDERAL PROCUREMENT RULES WAIVED FOR URGENT DEPLOYMENT",
  "COMMERCIAL ONTOLOGY PLATFORMS EXPAND ACROSS AGENCIES",
  "IMMIGRATIONOS AWARDED $29.9M WITHOUT COMPETING BIDS",
  "PROTOTYPE DELIVERY MANDATED WITHIN FIVE MONTHS",
  "FOLLOW ON CEILING DOUBLES TOTAL CONTRACT VALUE",
];

export const NewsHeadlineScrollWall: React.FC<NewsHeadlineScrollWallProps> = ({
  heroHeadline = "IMMIGRATIONOS AWARDED $29.9M WITHOUT COMPETING BIDS",
  surrounding = DEFAULT_HEADLINES,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 20));
  const scrollY = (1 - p) * 140;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        perspective: 1100,
      }}
    >
      <div
        style={{
          width: isVertical ? 940 : 1560,
          display: "flex",
          flexDirection: "column",
          gap: 26,
          transform: `rotateX(12deg) rotateY(-6deg) translateY(${scrollY.toFixed(1)}px)`,
        }}
      >
        {surrounding.slice(0, 5).map((line, idx) => {
          const isHero = idx === 2;
          const text = isHero ? heroHeadline : line;
          return (
            <div
              key={idx}
              style={{
                padding: isHero ? "30px 38px" : "20px 34px",
                borderRadius: 14,
                backgroundColor: isHero ? "rgba(255, 59, 29, 0.16)" : "rgba(255,255,255,0.03)",
                border: isHero ? "2px solid #FF3B1D" : "1px solid rgba(255,255,255,0.08)",
                boxShadow: isHero ? "0 0 42px rgba(255, 59, 29, 0.35)" : "none",
                filter: isHero ? "none" : "blur(3.2px)",
                opacity: isHero ? 1 : 0.45,
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isHero ? (isVertical ? 34 : 42) : isVertical ? 24 : 30,
                color: isHero ? "#FFFFFF" : "#A2AEC0",
              }}
            >
              {stripBannedDashes(text)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
