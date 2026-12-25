import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MacOSCursor } from "@remotion/mac-cursors";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #48 LIVE UI CLICK WALKTHROUGH (LAYERED SAAS DASHBOARD)
// Location: .\engine\primitives\doc_v9\LiveUIClickWalkthrough.tsx
// ============================================================================

export interface LiveUIClickWalkthroughProps {
  title?: string;
  filterLabel?: string;
  beforeMetric?: string;
  afterMetric?: string;
  startFrame?: number;
}

export const LiveUIClickWalkthrough: React.FC<LiveUIClickWalkthroughProps> = ({
  title = "CONTRACT FILTER",
  filterLabel = "SOLE SOURCE ONLY",
  beforeMetric = "142 CONTRACTS",
  afterMetric = "1 AWARD   $29.9M",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const cursorP = aeExpoOut(Math.min(1, rel / 14));
  const clicked = rel >= 14;
  const clickMorph = aeHeavySnap(Math.max(0, Math.min(1, (rel - 14) / 10)));
  const camZoom = 1 + 0.08 * aeExpoOut(Math.min(1, rel / 22));
  const ringP = clicked ? Math.min(1, (rel - 14) / 12) : 0;

  const curX = interpolate(cursorP, [0, 1], [620, 440]);
  const curY = interpolate(cursorP, [0, 1], [240, 68]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        perspective: 1200,
      }}
    >
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />
      <Img
        src={getV9AssetSrc("halftone_dot_matrix_overlay")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.14, mixBlendMode: "screen" }}
      />

      <div
        style={{
          position: "relative",
          width: isVertical ? 920 : 1280,
          borderRadius: 24,
          backgroundColor: "rgba(14, 18, 28, 0.84)",
          backdropFilter: "blur(24px)",
          borderTop: "1.5px solid rgba(255,255,255,0.34)",
          border: "1.5px solid rgba(255,255,255,0.18)",
          boxShadow: "0 38px 96px rgba(0,0,0,0.78)",
          transform: `rotateX(6deg) rotateY(-4deg) scale(${camZoom.toFixed(4)})`,
          display: "grid",
          gridTemplateColumns: isVertical ? "1fr" : "240px 1fr",
          overflow: "hidden",
        }}
      >
        {/* Sidebar Nav */}
        {!isVertical && (
          <div style={{ padding: "32px 24px", borderRight: "1px solid rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.03)", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 13, letterSpacing: "0.18em", color: "#00E5FF", marginBottom: 10 }}>
              WORKSPACE
            </div>
            {["OVERVIEW", "CONTRACTS", "ENTITIES", "AUDIT"].map((nav, i) => (
              <div
                key={nav}
                style={{
                  padding: "12px 16px",
                  borderRadius: 10,
                  backgroundColor: i === 1 ? "rgba(255, 59, 29, 0.18)" : "transparent",
                  border: i === 1 ? "1px solid rgba(255,59,29,0.5)" : "1px solid transparent",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  fontSize: 14,
                  color: i === 1 ? "#FFFFFF" : "#8D99AE",
                }}
              >
                {nav}
              </div>
            ))}
          </div>
        )}

        {/* Main Panel */}
        <div style={{ padding: isVertical ? "36px 30px" : "36px 44px", display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 28, color: "#F5F7FA" }}>
              {stripBannedDashes(title)}
            </div>

            <div
              style={{
                position: "relative",
                padding: "12px 24px",
                borderRadius: 999,
                backgroundColor: clicked ? "#FF3B1D" : "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(255,255,255,0.28)",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 15,
                color: "#FFFFFF",
                boxShadow: clicked ? "0 0 28px rgba(255,59,29,0.6)" : "none",
              }}
            >
              {stripBannedDashes(filterLabel)}
              {clicked && ringP < 1 && (
                <div
                  style={{
                    position: "absolute",
                    inset: -12 * ringP,
                    borderRadius: 999,
                    border: "2px solid #FF3B1D",
                    opacity: 1 - ringP,
                  }}
                />
              )}
            </div>
          </div>

          <div
            style={{
              padding: "32px 34px",
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.04)",
              border: `1.5px solid ${clicked ? "#FF3B1D" : "rgba(255,255,255,0.12)"}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${(0.96 + 0.04 * clickMorph).toFixed(4)})`,
            }}
          >
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 38 : 48, color: clicked ? "#FF5A2A" : "#9AA7BA" }}>
              {stripBannedDashes(clicked ? afterMetric : beforeMetric)}
            </div>
            <svg width="160" height="58" viewBox="0 0 160 58">
              <polyline
                points={clicked ? "6,50 44,44 82,36 120,18 154,8" : "6,28 44,32 82,26 120,30 154,24"}
                fill="none"
                stroke={clicked ? "#FF3B1D" : "#00E5FF"}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Status Pills */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {[
              { k: "MODIFICATION", v: "P00006" },
              { k: "COMPETITION", v: clicked ? "NONE" : "ALL" },
              { k: "STATUS", v: "ACTIVE" },
            ].map((pill) => (
              <div key={pill.k} style={{ padding: "10px 18px", borderRadius: 10, backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#B8C2D4" }}>
                <span style={{ color: "#7C8798" }}>{pill.k} </span>
                <span style={{ color: "#FFFFFF", fontWeight: 800 }}>{pill.v}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: isVertical ? curX * 0.8 : curX + 540,
            top: curY,
            width: 36,
            height: 36,
            pointerEvents: "none",
          }}
        >
          <MacOSCursor cursor="pointer" style={{ width: 36, height: 36 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
