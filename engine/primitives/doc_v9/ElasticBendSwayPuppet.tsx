import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #68 ELASTIC BEND SWAY PUPPET (FACELESS PROP / SILHOUETTE)
// Location: .\engine\primitives\doc_v9\ElasticBendSwayPuppet.tsx
// ============================================================================

export interface ElasticBendSwayPuppetProps {
  label?: string;
  subjectSrc?: string;
  startFrame?: number;
}

export const ElasticBendSwayPuppet: React.FC<ElasticBendSwayPuppetProps> = ({
  label = "HUMAN FACTOR",
  subjectSrc,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 18));

  const primarySway = Math.sin(rel * 0.22) * 7;
  const followSkew = Math.sin(rel * 0.22 - 0.8) * 2.4;
  const resolvedSubject =
    subjectSrc ?? staticFile("assets/v9_viral_pack/05_transparent_overlays/subject_silhouette_cutout.png");

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0C12", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 52%, rgba(0,229,255,0.18) 0%, rgba(7,9,14,0.85) 75%)",
        }}
      />

      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: isVertical ? 140 : 40 }}>
        <div
          style={{
            position: "absolute",
            top: isVertical ? 220 : 120,
            padding: "10px 24px",
            borderRadius: 8,
            backgroundColor: "rgba(18, 24, 38, 0.88)",
            border: "1px solid rgba(180,225,255,0.35)",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: "0.16em",
            color: "#A8E8FF",
          }}
        >
          {stripBannedDashes(label)}
        </div>

        <div
          style={{
            transformOrigin: "bottom center",
            transform: `scale(${0.88 + p * 0.12}) rotate(${primarySway.toFixed(2)}deg) skewX(${followSkew.toFixed(
              2
            )}deg)`,
          }}
        >
          <Img
            src={resolvedSubject}
            style={{
              height: isVertical ? 880 : 760,
              width: "auto",
              objectFit: "contain",
              filter: "drop-shadow(0 -6px 26px rgba(180,225,255,0.3))",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
