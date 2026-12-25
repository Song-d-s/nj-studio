import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #63 EXTRUDED 3D OBJECT CARD (LAYERED METALLIC Z-SLAB)
// Location: .\engine\primitives\doc_v9\Extruded3DObjectCard.tsx
// ============================================================================

export interface Extruded3DObjectCardProps {
  badge?: string;
  headline?: string;
  subline?: string;
  startFrame?: number;
}

const SLAB_LAYERS = 16;

export const Extruded3DObjectCard: React.FC<Extruded3DObjectCardProps> = ({
  badge = "CLASSIFIED RECORD",
  headline = "$29.89M",
  subline = "SOLE SOURCE CONTRACT MODIFICATION",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 24));
  const drift = handheldCameraDrift(frame, 6, 0.7);

  const rotY = -28 + p * 46 + Math.sin(rel * 0.08) * 4;
  const rotX = 14 - p * 6;
  const scale = 0.84 + p * 0.16;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0E14", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("minimalist_glass_pedestal_stage")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(1.06) translate3d(${drift.x * 0.5}px, ${drift.y * 0.5}px, 0)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.08) 0%, rgba(6,8,14,0.72) 85%)",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          perspective: 1400,
        }}
      >
        {/* Ground Contact Shadow */}
        <div
          style={{
            position: "absolute",
            width: isVertical ? 520 : 660,
            height: 70,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, transparent 72%)",
            transform: `translate3d(0, ${isVertical ? 230 : 210}px, 0) scale(${0.92 + p * 0.1})`,
            filter: "blur(14px)",
          }}
        />

        <div
          style={{
            position: "relative",
            width: isVertical ? 640 : 760,
            height: isVertical ? 380 : 390,
            transformStyle: "preserve-3d",
            transform: `scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`,
          }}
        >
          {/* Metallic Extruded Z-Depth Slices */}
          {Array.from({ length: SLAB_LAYERS }).map((_, idx) => {
            const zOffset = -idx * 2.2;
            const shade = Math.round(28 + (idx / SLAB_LAYERS) * 95);
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 28,
                  transform: `translateZ(${zOffset.toFixed(1)}px)`,
                  background: `linear-gradient(135deg, rgb(${shade + 25}, ${shade + 30}, ${
                    shade + 42
                  }) 0%, rgb(${Math.max(12, shade - 18)}, ${Math.max(14, shade - 16)}, ${
                    shade + 4
                  }) 100%)`,
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              />
            );
          })}

          {/* Front Specular Face */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 28,
              transform: "translateZ(2px)",
              background: "linear-gradient(145deg, rgba(24,30,44,0.96) 0%, rgba(10,13,20,0.98) 100%)",
              border: "1.5px solid rgba(255,255,255,0.38)",
              boxShadow: "inset 0 2px 18px rgba(255,255,255,0.22), 0 30px 80px rgba(0,0,0,0.75)",
              padding: "42px 52px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "inline-block",
                alignSelf: "flex-start",
                padding: "8px 18px",
                borderRadius: 8,
                backgroundColor: "#FF3B1D",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: "0.14em",
                color: "#FFFFFF",
              }}
            >
              {stripBannedDashes(badge)}
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: isVertical ? 84 : 104,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.95,
                background: "linear-gradient(180deg, #FFFFFF 0%, #B8C4D8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {stripBannedDashes(headline)}
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#9FB0C8",
              }}
            >
              {stripBannedDashes(subline)}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
