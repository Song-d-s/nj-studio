import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { MacOSCursor } from "@remotion/mac-cursors";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #32 BROWSER SEARCH AUTOTYPE
// Location: .\engine\primitives\doc_v9\BrowserSearchAutotype.tsx
// ============================================================================

export interface BrowserSearchAutotypeProps {
  query?: string;
  results?: string[];
  startFrame?: number;
}

export const BrowserSearchAutotype: React.FC<BrowserSearchAutotypeProps> = ({
  query = "70CTD022FR0000170",
  results = [
    "70CTD022FR0000170   $29,898,236 SOLE SOURCE",
    "ICE ICM CASE MANAGEMENT MODIFICATION P00006",
    "PROTOTYPE DELIVERY   25 SEP 2025",
  ],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const cleanQ = stripBannedDashes(query);
  const typedLen = Math.min(cleanQ.length, Math.floor(rel * 1.1) + 3);
  const typed = cleanQ.slice(0, typedLen);
  const listP = aeHeavySnap(Math.max(0, Math.min(1, (rel - 8) / 14)));
  const cursorP = aeExpoOut(Math.max(0, Math.min(1, (rel - 12) / 14)));
  const zoom = 1 + 0.05 * cursorP;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 52px 360px" : "80px 140px",
          transform: `scale(${zoom.toFixed(4)})`,
        }}
      >
        <div style={{ width: "100%", maxWidth: 1080, display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              padding: "24px 30px",
              borderRadius: 18,
              backgroundColor: "rgba(18, 22, 34, 0.88)",
              backdropFilter: "blur(22px)",
              border: "2px solid rgba(0, 229, 255, 0.65)",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: isVertical ? 26 : 32,
              fontWeight: 700,
              color: "#FFFFFF",
              boxShadow: "0 24px 64px rgba(0,0,0,0.65)",
            }}
          >
            {typed}
            <span style={{ color: "#00E5FF" }}>|</span>
          </div>

          <div
            style={{
              position: "relative",
              borderRadius: 16,
              backgroundColor: "rgba(14, 18, 28, 0.92)",
              border: "1.5px solid rgba(255,255,255,0.16)",
              overflow: "hidden",
              opacity: listP,
              transform: `translateY(${((1 - listP) * 18).toFixed(1)}px)`,
            }}
          >
            {results.slice(0, 3).map((res, idx) => (
              <div
                key={idx}
                style={{
                  padding: "20px 28px",
                  borderBottom: idx < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
                  backgroundColor: idx === 0 && cursorP > 0.7 ? "rgba(255, 59, 29, 0.2)" : "transparent",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: idx === 0 ? 800 : 600,
                  fontSize: isVertical ? 22 : 24,
                  color: idx === 0 ? "#FFFFFF" : "#A7B2C4",
                }}
              >
                {stripBannedDashes(res)}
              </div>
            ))}

            <div
              style={{
                position: "absolute",
                left: 180 + 260 * cursorP,
                top: 120 - 84 * cursorP,
                width: 34,
                height: 34,
                pointerEvents: "none",
              }}
            >
              <MacOSCursor cursor="pointer" style={{ width: 34, height: 34 }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
