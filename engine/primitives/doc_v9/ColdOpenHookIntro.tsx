import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MatchCutWordStack } from "./MatchCutWordStack";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — COLD OPEN HOOK INTRO (0.0s - 3.0s SCROLL-STOP OPENER)
// Location: .\engine\primitives\doc_v9\ColdOpenHookIntro.tsx
// ============================================================================

export type ColdOpenMode = "tactile" | "spatial" | "brutalist";

export interface ColdOpenHookIntroProps {
  targetWord?: string;
  headline?: string;
  accentFigure?: string;
  mode?: ColdOpenMode;
  flashAsset?: "film_burn_35mm_orange_screen" | "prism_lens_flare_cyan_red_screen";
  startFrame?: number;
}

export const ColdOpenHookIntro: React.FC<ColdOpenHookIntroProps> = ({
  targetWord = "SURVEILLANCE",
  headline = "NO BID FEDERAL CONTRACT",
  accentFigure = "$29.9M",
  mode = "tactile",
  flashAsset = "film_burn_35mm_orange_screen",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  // Beat 1 (0-18f): Rapid 8fps MatchCutWordStack flash (zero fade-in from black)
  // Beat 2 (18-24f): Screen-blended film burn / prism flare cut
  // Beat 3 (24-90f): Bold kinetic headline + accentFigure slam with 1.0 -> 1.08 push-in
  const showMatchCut = rel < 20;
  const showFlash = rel >= 17 && rel <= 25;
  const flashOpacity = showFlash
    ? interpolate(rel, [17, 20, 25], [0, 0.92, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const beat3Rel = Math.max(0, rel - 22);
  const slamP = aeSnap(Math.min(1, beat3Rel / 14));
  const pushScale = interpolate(rel, [22, 90], [1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bgStyle: React.CSSProperties =
    mode === "tactile"
      ? { backgroundColor: "#F2ECE1", color: "#121316" }
      : mode === "spatial"
      ? { backgroundColor: "#080B12", color: "#F5F7FA" }
      : { backgroundColor: "#0B0C10", color: "#F6F7FA" };

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...bgStyle }}>
      {showMatchCut && <MatchCutWordStack targetWord={targetWord} stepFps={8} />}

      {rel >= 20 && (
        <AbsoluteFill
          style={{
            transform: `scale(${pushScale.toFixed(4)})`,
            justifyContent: "center",
            alignItems: "center",
            padding: isVertical ? "220px 64px 360px" : "80px 120px",
          }}
        >
          {mode === "spatial" && (
            <Img
              src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.78,
              }}
            />
          )}

          {mode === "tactile" && (
            <Img
              src={getV9AssetSrc("claude_warm_alabaster_editorial_canvas")}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.85,
              }}
            />
          )}

          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: mode === "brutalist" ? "flex-start" : "center",
              textAlign: mode === "brutalist" ? "left" : "center",
              gap: isVertical ? 22 : 26,
              padding:
                mode === "spatial"
                  ? isVertical
                    ? "48px 40px"
                    : "56px 76px"
                  : 0,
              borderRadius: mode === "spatial" ? 28 : 0,
              backgroundColor:
                mode === "spatial" ? "rgba(14, 18, 28, 0.76)" : "transparent",
              border:
                mode === "spatial" ? "1.5px solid rgba(255, 255, 255, 0.2)" : "none",
              backdropFilter: mode === "spatial" ? "blur(18px)" : undefined,
              boxShadow:
                mode === "spatial" ? "0 36px 90px rgba(0,0,0,0.65)" : undefined,
              transform: `scale(${(0.84 + 0.16 * slamP).toFixed(4)})`,
              opacity: slamP,
            }}
          >
            {mode === "brutalist" && (
              <div
                style={{
                  width: isVertical ? 84 : 112,
                  height: 14,
                  backgroundColor: "#FF3B1D",
                }}
              />
            )}

            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 116 : 152,
                lineHeight: 0.94,
                letterSpacing: "-0.04em",
                color: mode === "tactile" ? "#FF3B1D" : "#FF4B26",
                textShadow:
                  mode === "tactile"
                    ? "0 10px 28px rgba(255, 59, 29, 0.22)"
                    : "0 0 42px rgba(255, 59, 29, 0.55)",
              }}
            >
              {stripBannedDashes(accentFigure)}
            </div>

            <div
              style={{
                fontFamily:
                  mode === "tactile"
                    ? "'Playfair Display', Georgia, serif"
                    : "'Montserrat', sans-serif",
                fontStyle: mode === "tactile" ? "italic" : "normal",
                fontWeight: 900,
                fontSize: isVertical ? 52 : 68,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                maxWidth: isVertical ? 900 : 1280,
                color: mode === "tactile" ? "#14161A" : "#F5F7FA",
              }}
            >
              {stripBannedDashes(headline)}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {showFlash && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <Img
            src={getV9AssetSrc(flashAsset)}
            style={{
              ...getV9AssetStyle(flashAsset, flashOpacity),
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
