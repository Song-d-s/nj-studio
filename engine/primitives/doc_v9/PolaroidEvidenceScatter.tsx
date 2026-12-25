import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #39 POLAROID EVIDENCE SCATTER
// Location: .\engine\primitives\doc_v9\PolaroidEvidenceScatter.tsx
// ============================================================================

export interface PolaroidItem {
  caption: string;
  tag: string;
  rotateDeg: number;
  plateId?: "dark_server_corridor_plate" | "cyber_globe_orbital_dark_plate" | "aurora_mesh_dark_satin_plate";
}

export interface PolaroidEvidenceScatterProps {
  items?: PolaroidItem[];
  startFrame?: number;
}

const DEFAULT_POLAROIDS: PolaroidItem[] = [
  { caption: "SERVER CORRIDOR", tag: "EXHIBIT A", rotateDeg: -7, plateId: "dark_server_corridor_plate" },
  { caption: "ORBITAL RELAY", tag: "EXHIBIT B", rotateDeg: 5, plateId: "cyber_globe_orbital_dark_plate" },
  { caption: "DATA GRAPH", tag: "EXHIBIT C", rotateDeg: -4, plateId: "aurora_mesh_dark_satin_plate" },
  { caption: "CORE NODE", tag: "EXHIBIT D", rotateDeg: 8, plateId: "dark_server_corridor_plate" },
];

export const PolaroidEvidenceScatter: React.FC<PolaroidEvidenceScatterProps> = ({
  items = DEFAULT_POLAROIDS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090D",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
      />

      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: isVertical ? "repeat(2, 410px)" : "repeat(4, 360px)",
          gap: isVertical ? 28 : 34,
          padding: isVertical ? "220px 48px 360px" : "80px 90px",
        }}
      >
        {items.slice(0, 4).map((item, idx) => {
          const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 4) / 14)));
          const scale = 1.25 - 0.25 * p;
          return (
            <div
              key={idx}
              style={{
                backgroundColor: "#F6F3EC",
                padding: "16px 16px 26px",
                borderRadius: 4,
                boxShadow: "0 26px 60px rgba(0,0,0,0.72)",
                transform: `rotate(${item.rotateDeg}deg) scale(${scale.toFixed(4)})`,
                opacity: Math.min(1, p * 1.4),
              }}
            >
              <div style={{ width: "100%", height: isVertical ? 240 : 250, overflow: "hidden", backgroundColor: "#111" }}>
                <Img
                  src={getV9AssetSrc(item.plateId ?? "dark_server_corridor_plate")}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div style={{ marginTop: 14, fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 13, color: "#FF3B1D", letterSpacing: "0.14em" }}>
                {stripBannedDashes(item.tag)}
              </div>
              <div style={{ marginTop: 4, fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 22, color: "#151619" }}>
                {stripBannedDashes(item.caption)}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
