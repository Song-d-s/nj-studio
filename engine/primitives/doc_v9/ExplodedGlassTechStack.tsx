import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #27 EXPLODED GLASS TECH STACK (SMOKED GLASS SLABS)
// Location: .\engine\primitives\doc_v9\ExplodedGlassTechStack.tsx
// ============================================================================

export interface TechStackLayer {
  name: string;
  detail: string;
  accent?: string;
}

export interface ExplodedGlassTechStackProps {
  layers?: TechStackLayer[];
  startFrame?: number;
}

const DEFAULT_LAYERS: TechStackLayer[] = [
  { name: "FIELD INTERFACE", detail: "MOBILE & TERMINAL ACCESS", accent: "#00E5FF" },
  { name: "ONTOLOGY GRAPH", detail: "ENTITY RESOLUTION CORE", accent: "#FF3B1D" },
  { name: "FEDERATED QUERY", detail: "CROSS AGENCY INDEX", accent: "#F5B82E" },
  { name: "RAW INGEST", detail: "BIOMETRIC & BORDER LOGS", accent: "#00E5FF" },
];

export const ExplodedGlassTechStack: React.FC<ExplodedGlassTechStackProps> = ({
  layers = DEFAULT_LAYERS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const spread = aeHeavySnap(Math.min(1, rel / 20));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080E",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Ambient radial glow + subtle floor reflection */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 42% 48%, rgba(0, 229, 255, 0.14) 0%, rgba(255, 59, 29, 0.08) 38%, transparent 72%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 260 : 40,
          width: isVertical ? 460 : 580,
          height: 90,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0, 229, 255, 0.18) 0%, transparent 70%)",
          filter: "blur(18px)",
        }}
      />

      {/* Glowing vertical cyan/vermilion light beams */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? "32%" : "36%",
          width: 4,
          height: isVertical ? 780 : 560,
          background: "linear-gradient(to bottom, transparent, #00E5FF, #FF3B1D, #00E5FF, transparent)",
          boxShadow: "0 0 28px rgba(0, 229, 255, 0.6)",
          opacity: 0.72 * spread,
        }}
      />

      <div
        style={{
          position: "relative",
          width: isVertical ? 900 : 1320,
          height: isVertical ? 820 : 620,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {layers.slice(0, 4).map((layer, idx) => {
          const offsetIdx = idx - 1.5;
          const yOffset = offsetIdx * (isVertical ? 148 : 114) * spread;
          const accent = layer.accent ?? "#00E5FF";

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                transform: `translateY(${yOffset.toFixed(1)}px)`,
                display: "flex",
                alignItems: "center",
                gap: isVertical ? 28 : 54,
              }}
            >
              {/* Translucent Smoked-Glass Slab + Top Specular Edge + Micro-Grid Circuitry */}
              <div
                style={{
                  position: "relative",
                  width: isVertical ? 270 : 360,
                  height: isVertical ? 116 : 134,
                  transform: "perspective(900px) rotateX(58deg) rotateZ(-26deg)",
                  borderRadius: 16,
                  background: `linear-gradient(135deg, rgba(30, 38, 58, 0.86) 0%, rgba(12, 16, 26, 0.78) 100%)`,
                  backdropFilter: "blur(18px)",
                  borderTop: "2.5px solid rgba(255, 255, 255, 0.72)",
                  borderLeft: `1.5px solid ${accent}`,
                  borderRight: `1.5px solid ${accent}66`,
                  borderBottom: `3px solid ${accent}`,
                  boxShadow: `0 22px 48px rgba(0,0,0,0.75), inset 0 0 24px ${accent}22`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 10,
                    backgroundImage: `linear-gradient(${accent}22 1px, transparent 1px), linear-gradient(90deg, ${accent}22 1px, transparent 1px)`,
                    backgroundSize: "18px 18px",
                    borderRadius: 8,
                  }}
                />
              </div>

              {/* Side Callout Label */}
              <div style={{ width: isVertical ? 380 : 440 }}>
                <div
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 900,
                    fontSize: isVertical ? 24 : 28,
                    color: "#F5F7FA",
                  }}
                >
                  {stripBannedDashes(layer.name)}
                </div>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: isVertical ? 15 : 17,
                    fontWeight: 700,
                    color: accent,
                    marginTop: 4,
                  }}
                >
                  {stripBannedDashes(layer.detail)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
