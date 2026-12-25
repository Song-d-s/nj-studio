import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { aeExpoOut, aeHeavySnap, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #46 CERAMIC LIGHT BENTO GRID (CLAUDE / APPLE LIGHT)
// Location: .\engine\primitives\doc_v9\CeramicLightBentoGrid.tsx
// ============================================================================

export interface CeramicLightBentoGridProps {
  heroMetric?: string;
  heroLabel?: string;
  startFrame?: number;
}

export const CeramicLightBentoGrid: React.FC<CeramicLightBentoGridProps> = ({
  heroMetric = "3.4x",
  heroLabel = "QUERY VELOCITY",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const drift = handheldCameraDrift(frame, 14, 0.55);

  const p0 = aeHeavySnap(Math.min(1, rel / 14));
  const p1 = aeHeavySnap(Math.max(0, Math.min(1, (rel - 3) / 14)));
  const p2 = aeHeavySnap(Math.max(0, Math.min(1, (rel - 6) / 14)));
  const p3 = aeHeavySnap(Math.max(0, Math.min(1, (rel - 9) / 14)));
  const curveP = aeExpoOut(Math.max(0, Math.min(1, (rel - 4) / 20)));

  const curvePath = "M 16 140 C 80 135, 130 95, 200 102 C 270 108, 320 42, 410 22";
  const ev = evolvePath(curveP, curvePath);

  const tileStyle = (p: number): React.CSSProperties => ({
    backgroundColor: "rgba(255, 255, 255, 0.86)",
    backdropFilter: "blur(18px)",
    borderRadius: 24,
    border: "1.5px solid rgba(255, 255, 255, 0.95)",
    boxShadow: "0 24px 60px rgba(42, 34, 24, 0.09), 0 4px 12px rgba(42, 34, 24, 0.04)",
    padding: isVertical ? 28 : 34,
    transform: `translateY(${((1 - p) * 32).toFixed(1)}px) scale(${(0.92 + 0.08 * p).toFixed(4)})`,
    opacity: p,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F2EB", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("claude_warm_alabaster_editorial_canvas")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 48px 360px" : "70px 140px",
          perspective: 1200,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1380,
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.15fr 1fr",
            gap: 24,
            transform: `rotateX(4deg) rotateY(-4deg) translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0)`,
          }}
        >
          {/* Tile 1: Coral-Vermilion Growth Curve */}
          <div style={{ ...tileStyle(p0), display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: isVertical ? 230 : 280 }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 800, color: "#D97757", letterSpacing: "0.14em" }}>
              EXPANSION TRAJECTORY
            </div>
            <svg viewBox="0 0 430 160" style={{ width: "100%", height: 150, overflow: "visible" }}>
              <path d={curvePath} fill="none" stroke="#FF3B1D" strokeWidth="5.5" strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
            </svg>
          </div>

          {/* Tile 2: Bold Hero Metric */}
          <div style={{ ...tileStyle(p1), display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 800, color: "#7B746A", letterSpacing: "0.14em" }}>
              {stripBannedDashes(heroLabel)}
            </div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 88 : 112, lineHeight: 0.95, color: "#1A1816", marginTop: 10 }}>
              {stripBannedDashes(heroMetric)}
            </div>
          </div>

          {/* Tile 3: Sole Source Metric */}
          <div style={{ ...tileStyle(p2), display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 800, color: "#7B746A" }}>INITIAL AWARD</div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 40, color: "#1A1816", marginTop: 4 }}>$29.9M</div>
            </div>
            <div style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "rgba(217, 119, 87, 0.14)", fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 14, color: "#D97757" }}>
              APPROVED
            </div>
          </div>

          {/* Tile 4: Delivery Window */}
          <div style={{ ...tileStyle(p3), display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 800, color: "#7B746A" }}>PROTOTYPE WINDOW</div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 40, color: "#1A1816", marginTop: 4 }}>5 MONTHS</div>
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, color: "#1A1816" }}>
              SEP 2025
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
