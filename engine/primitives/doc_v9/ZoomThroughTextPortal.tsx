import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #38 ZOOM THROUGH TEXT PORTAL (1x -> 22x REVEAL)
// Location: .\engine\primitives\doc_v9\ZoomThroughTextPortal.tsx
// ============================================================================

export interface ZoomThroughTextPortalProps {
  word?: string;
  backgroundPlateId?: "dark_server_corridor_plate" | "obsidian_desk_topdown_plate";
  startFrame?: number;
}

export const ZoomThroughTextPortal: React.FC<ZoomThroughTextPortalProps> = ({
  word = "SYSTEM",
  backgroundPlateId = "dark_server_corridor_plate",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / Math.max(16, durationInFrames)));
  const textScale = interpolate(p, [0, 1], [1, 22]);
  const textOpacity = interpolate(p, [0.55, 0.95], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc(backgroundPlateId)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${(1.12 - 0.12 * p).toFixed(4)})`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: `rgba(8, 10, 16, ${(0.88 * textOpacity).toFixed(3)})`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "'Anton', 'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: isVertical ? 160 : 240,
            color: "#F5F7FA",
            letterSpacing: "0.02em",
            transform: `scale(${textScale.toFixed(3)})`,
            opacity: textOpacity,
          }}
        >
          {stripBannedDashes(word).toUpperCase()}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
