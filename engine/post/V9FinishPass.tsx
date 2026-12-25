import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { getV9AssetSrc, getV9AssetStyle } from "../assets/v9ViralPack";

// ============================================================================
// NJ STUDIO OS v9.0 — UNIFIED FINISHING PASS (ZERO BLACK EDGE SCRIMS)
// Location: .\engine\post\V9FinishPass.tsx
// ============================================================================

export interface V9FinishPassProps {
  children: React.ReactNode;
  enableGrain?: boolean;
  grainOpacity?: number; // 0.10 to 0.16 recommended
  transitionFlashFrames?: number[];
  flashKind?: "film_burn" | "prism_flare";
  enableOpticalFocusCorners?: boolean;
  focusCornersOpacity?: number;
  // Explicitly locked at 0 per NJ Studio OS v9.0 Clean-Frame Law
  topScrimOpacity?: 0;
  bottomScrimOpacity?: 0;
}

export const V9FinishPass: React.FC<V9FinishPassProps> = ({
  children,
  enableGrain = true,
  grainOpacity = 0.13,
  transitionFlashFrames = [],
  flashKind = "film_burn",
  enableOpticalFocusCorners = false,
  focusCornersOpacity = 0.28,
}) => {
  const frame = useCurrentFrame();
  const clampedGrain = Math.max(0.08, Math.min(0.18, grainOpacity));

  const flashAsset =
    flashKind === "prism_flare"
      ? "prism_lens_flare_cyan_red_screen"
      : "film_burn_35mm_orange_screen";

  // Find active flash intensity around transitionFlashFrames (+/- 7 frames)
  let flashOpacity = 0;
  for (const tf of transitionFlashFrames) {
    const dist = Math.abs(frame - tf);
    if (dist <= 7) {
      const o = interpolate(dist, [0, 7], [0.78, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      flashOpacity = Math.max(flashOpacity, o);
    }
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {children}

      {/* Optional subtle optical focus corners for macro zooms */}
      {enableOpticalFocusCorners && (
        <AbsoluteFill style={getV9AssetStyle("optical_focus_corners_minimal", focusCornersOpacity)}>
          <Img
            src={getV9AssetSrc("optical_focus_corners_minimal")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      {/* Screen-blended 35mm film burn or prism lens flare on scene transitions */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill style={getV9AssetStyle(flashAsset, flashOpacity)}>
          <Img
            src={getV9AssetSrc(flashAsset)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      {/* Unified monochrome 35mm finishing grain (overlay 10%-16%) */}
      {enableGrain && (
        <AbsoluteFill style={getV9AssetStyle("film_grain_monochrome_35mm", clampedGrain)}>
          <Img
            src={getV9AssetSrc("film_grain_monochrome_35mm")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(1.04) translate(${(frame % 3) * 4 - 4}px, ${((frame + 1) % 3) * 4 - 4}px)`,
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
