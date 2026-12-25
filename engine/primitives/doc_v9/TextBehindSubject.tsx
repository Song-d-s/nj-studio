import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — TEXT BEHIND SUBJECT (BACKLIT SILHOUETTE + RIM LIGHT)
// Location: .\engine\primitives\doc_v9\TextBehindSubject.tsx
// ============================================================================

export interface TextBehindSubjectProps {
  giantWord: string;
  subjectSrc?: string;
  textColor?: string;
  rimColor?: string;
  startFrame?: number;
}

export const TextBehindSubject: React.FC<TextBehindSubjectProps> = ({
  giantWord,
  subjectSrc,
  textColor = "#F5F7FA",
  rimColor = "rgba(180, 225, 255, 0.28)",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const bgShift = interpolate(rel, [0, Math.max(1, durationInFrames)], [0, -18], { extrapolateRight: "clamp" });
  const bgScale = interpolate(rel, [0, Math.max(1, durationInFrames)], [1.06, 1.12], { extrapolateRight: "clamp" });
  const textShift = interpolate(rel, [0, Math.max(1, durationInFrames)], [14, -22], { extrapolateRight: "clamp" });
  const fgShift = interpolate(rel, [0, Math.max(1, durationInFrames)], [28, -32], { extrapolateRight: "clamp" });
  const cleanWord = stripBannedDashes(giantWord).toUpperCase();
  const resolvedSubject = subjectSrc ?? staticFile("assets/v9_viral_pack/05_transparent_overlays/subject_silhouette_cutout.png");

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10", overflow: "hidden" }}>
      {/* Layer 1: Dark Server Corridor Plate */}
      <AbsoluteFill style={{ transform: `scale(${bgScale.toFixed(4)}) translate3d(${bgShift.toFixed(1)}px, 0, 0)` }}>
        <Img
          src={getV9AssetSrc("dark_server_corridor_plate")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Volumetric Backlit Mist Glow Behind Subject & Letters */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, rgba(0,229,255,0.22) 0%, rgba(255,59,29,0.1) 34%, rgba(0,0,0,0) 68%)`,
          pointerEvents: "none",
        }}
      />

      {/* Layer 2: Giant Edge-to-Edge Condensed White Typography (260px+, 100% readable) */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `translate3d(${textShift.toFixed(1)}px, -24px, 0)`,
        }}
      >
        <div
          style={{
            fontFamily: "'Anton', 'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: isVertical ? 185 : 275,
            lineHeight: 0.9,
            letterSpacing: "0.01em",
            color: textColor,
            textShadow: "0 24px 64px rgba(0,0,0,0.85)",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          {cleanWord}
        </div>
      </AbsoluteFill>

      {/* Layer 3: Moody Dark Backlit Human Silhouette Foreground Cutout (<=20% letter occlusion) */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          transform: `translate3d(${fgShift.toFixed(1)}px, 36px, 0)`,
          pointerEvents: "none",
        }}
      >
        <Img
          src={resolvedSubject}
          style={{
            height: isVertical ? "48%" : "58%",
            width: "auto",
            objectFit: "contain",
            filter: `brightness(0.14) contrast(1.25) drop-shadow(0 -10px 36px ${rimColor}) drop-shadow(0 18px 40px rgba(0,0,0,0.9))`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
