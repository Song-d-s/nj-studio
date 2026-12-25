import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { Highlight } from "@remotion/rough-notation";
import { aeHeavySnap, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #45 SOCIAL POST SPOTLIGHT 3D
// Location: .\engine\primitives\doc_v9\SocialPostSpotlight3D.tsx
// ============================================================================

export interface SocialPostSpotlight3DProps {
  author?: string;
  handle?: string;
  quoteBefore?: string;
  highlighted?: string;
  quoteAfter?: string;
  likesTarget?: number;
  startFrame?: number;
}

export const SocialPostSpotlight3D: React.FC<SocialPostSpotlight3DProps> = ({
  author = "FEDERAL PROCUREMENT WATCH",
  handle = "@ProcurementLog",
  quoteBefore = "Modification P00006 locks ",
  highlighted = "$29.9M sole source",
  quoteAfter = " with zero competing vendors.",
  likesTarget = 14800,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeHeavySnap(Math.min(1, rel / 16));
  const hlP = aeHeavySnap(Math.max(0, Math.min(1, (rel - 8) / 14)));
  const drift = handheldCameraDrift(frame, 19, 0.7);
  const likes = Math.round(likesTarget * Math.min(1, rel / 22));

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 52px 360px" : "80px 180px",
          perspective: 1100,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1080,
            padding: isVertical ? "38px 32px" : "46px 54px",
            borderRadius: 24,
            backgroundColor: "rgba(16, 20, 30, 0.88)",
            backdropFilter: "blur(22px)",
            border: "1.5px solid rgba(255,255,255,0.22)",
            boxShadow: "0 36px 90px rgba(0,0,0,0.75)",
            transform: `rotateX(6deg) rotateY(-8deg) translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(
              1
            )}px, 0) scale(${(0.86 + 0.14 * p).toFixed(4)})`,
            opacity: p,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", backgroundColor: "#FF3B1D", display: "flex", justifyContent: "center", alignItems: "center", fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>
              P
            </div>
            <div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>
                {stripBannedDashes(author)}
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, color: "#8C98AC" }}>
                {stripBannedDashes(handle)}
              </div>
            </div>
          </div>

          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: isVertical ? 32 : 38, lineHeight: 1.32, color: "#F5F7FA" }}>
            {stripBannedDashes(quoteBefore)}
            <Highlight progress={hlP} color="#FF3B1D" padding={{ top: 4, right: 4, bottom: 4, left: 4 }} seed={21}>
              <span style={{ color: "#FFFFFF" }}>{stripBannedDashes(highlighted)}</span>
            </Highlight>
            {stripBannedDashes(quoteAfter)}
          </div>

          <div style={{ marginTop: 28, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", gap: 36, fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 700, color: "#F5B82E" }}>
            <span>{likes.toLocaleString()} LIKES</span>
            <span>{Math.round(likes * 0.24).toLocaleString()} SHARES</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
