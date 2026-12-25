import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #25 HALFTONE TORN SPLIT (WIDE TORN PAPER SEAM)
// Location: .\engine\primitives\doc_v9\HalftoneTornSplit.tsx
// ============================================================================

export interface HalftoneTornSplitProps {
  beforeLabel?: string;
  beforeStat?: string;
  afterLabel?: string;
  afterStat?: string;
  startFrame?: number;
}

export const HalftoneTornSplit: React.FC<HalftoneTornSplitProps> = ({
  beforeLabel = "BEFORE",
  beforeStat = "MANUAL SILOS",
  afterLabel = "AFTER",
  afterStat = "REAL TIME SEARCH",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeHeavySnap(Math.min(1, rel / 18));

  const topX = 56 - p * 4;
  const botX = 42 - p * 4;

  return (
    <AbsoluteFill style={{ backgroundColor: "#141820", overflow: "hidden" }}>
      {/* Left/Top Cool Steel-Blue Halftone ("BEFORE") */}
      <AbsoluteFill
        style={{
          backgroundColor: "#253B56",
          backgroundImage:
            "radial-gradient(rgba(160, 205, 245, 0.24) 2px, transparent 0)",
          backgroundSize: "16px 16px",
          justifyContent: "center",
          alignItems: isVertical ? "center" : "flex-start",
          padding: isVertical ? "200px 64px 560px" : "80px 90px",
        }}
      >
        <div
          style={{
            maxWidth: isVertical ? 840 : 560,
            transform: `translateY(${((1 - p) * -36).toFixed(1)}px)`,
            opacity: p,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: "0.22em",
              color: "#9CC8F5",
              marginBottom: 14,
            }}
          >
            {stripBannedDashes(beforeLabel)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 60 : 66,
              lineHeight: 0.98,
              color: "#F2F6FA",
            }}
          >
            {stripBannedDashes(beforeStat)}
          </div>
        </div>
      </AbsoluteFill>

      {/* Diagonal Warm Charcoal/Vermilion Halftone ("AFTER") */}
      <AbsoluteFill
        style={{
          backgroundColor: "#1A1617",
          backgroundImage:
            "radial-gradient(rgba(255, 59, 29, 0.28) 2px, transparent 0)",
          backgroundSize: "16px 16px",
          clipPath: isVertical
            ? `polygon(0 ${(56 - p * 6).toFixed(1)}%, 100% ${(42 - p * 6).toFixed(1)}%, 100% 100%, 0 100%)`
            : `polygon(${topX.toFixed(1)}% 0, 100% 0, 100% 100%, ${botX.toFixed(1)}% 100%)`,
          justifyContent: "center",
          alignItems: isVertical ? "center" : "flex-end",
          padding: isVertical ? "560px 64px 220px" : "80px 90px",
        }}
      >
        <div
          style={{
            maxWidth: isVertical ? 840 : 620,
            textAlign: isVertical ? "center" : "right",
            transform: `translateY(${((1 - p) * 36).toFixed(1)}px)`,
            opacity: p,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: "0.22em",
              color: "#FF5A36",
              marginBottom: 14,
            }}
          >
            {stripBannedDashes(afterLabel)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 60 : 66,
              lineHeight: 0.98,
              color: "#FAF6EE",
            }}
          >
            {stripBannedDashes(afterStat)}
          </div>
        </div>
      </AbsoluteFill>

      {/* Wide Jagged Torn Cream-Paper Seam */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? "50%" : `${((topX + botX) / 2).toFixed(1)}%`,
          top: "50%",
          width: 220,
          height: "170%",
          transform: isVertical
            ? `translate(-50%, -50%) rotate(82deg)`
            : `translate(-50%, -50%) rotate(13.8deg)`,
          pointerEvents: "none",
          filter: "drop-shadow(-14px 0 28px rgba(0,0,0,0.72)) drop-shadow(14px 0 28px rgba(0,0,0,0.72))",
        }}
      >
        <Img
          src={getV9AssetSrc("torn_paper_edge_vertical_mask")}
          style={{ width: "100%", height: "100%", objectFit: "fill" }}
        />
      </div>
    </AbsoluteFill>
  );
};
