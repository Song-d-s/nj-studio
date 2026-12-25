import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { CameraLayer3D, NullCamera3D, type NullCameraKeyframe } from "../../camera/NullCamera3D";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.7 — #58 NULL CAMERA XYZ PARALLAX (KEYFRAMED FLY-PAST STAGING)
// Location: .\engine\primitives\doc_v9\NullCameraXYZParallax.tsx
// ============================================================================

export interface NullCameraXYZParallaxProps {
  heroTitle?: string;
  subjectATitle?: string;
  subjectASub?: string;
  subjectBTitle?: string;
  subjectBSub?: string;
  subjectSrc?: string;
}

const FLYPAST_KEYFRAMES: NullCameraKeyframe[] = [
  { frame: 0, x: 260, y: 30, z: 1180, rotX: 1, rotY: -12, rotZ: 0, focusDistance: 380, depthOfField: 140 },
  { frame: 36, x: -260, y: -20, z: 540, rotX: 0.5, rotY: 13, rotZ: -2.5, focusDistance: -320, depthOfField: 140 },
  { frame: 66, x: 0, y: -70, z: 980, rotX: -1, rotY: -6, rotZ: 1.5, focusDistance: -680, depthOfField: 160 },
  { frame: 90, x: 40, y: 0, z: 1280, rotX: 0, rotY: 2, rotZ: 0, focusDistance: 380, depthOfField: 180 },
];

export const NullCameraXYZParallax: React.FC<NullCameraXYZParallaxProps> = ({
  heroTitle = "IMMIGRATION OS",
  subjectATitle = "$29,898,236",
  subjectASub = "SOLE SOURCE AWARD",
  subjectBTitle = "MOD P00006",
  subjectBSub = "ICE ICM SYSTEM",
  subjectSrc,
}) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const resolvedShadowMan =
    subjectSrc ?? staticFile("assets/v9_viral_pack/05_transparent_overlays/subject_silhouette_cutout.png");

  return (
    <NullCamera3D
      keyframes={FLYPAST_KEYFRAMES}
      fov={54}
      blurStrength={0.016}
      fogNear={1100}
      fogFar={2350}
      fogColor="#06080E"
    >
      {/* Z = -950: Deep Atmospheric Server Corridor Plate */}
      <CameraLayer3D z={-950} scale={2.1}>
        <Img
          src={getV9AssetSrc("dark_server_corridor_plate")}
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.82 }}
        />
      </CameraLayer3D>

      {/* Z = -680: Deep Center Anchor C (Editorial Headline) */}
      <CameraLayer3D x={0} y={-180} z={-680} scale={1.18}>
        <div
          style={{
            padding: isVertical ? "0 36px" : "0 80px",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: isVertical ? 76 : 108,
            lineHeight: 0.94,
            letterSpacing: "-0.03em",
            color: "#F6F7F9",
            textAlign: "center",
            whiteSpace: "nowrap",
            textShadow: "0 24px 64px rgba(0,0,0,0.92)",
          }}
        >
          {stripBannedDashes(heroTitle)}
        </div>
      </CameraLayer3D>

      {/* Z = -500: Backlit Shadow Man Reference Cutout */}
      <CameraLayer3D x={20} y={135} z={-500} scale={1.08}>
        <Img
          src={resolvedShadowMan}
          style={{
            height: isVertical ? 640 : 680,
            width: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 -6px 26px rgba(180, 225, 255, 0.28))",
          }}
        />
      </CameraLayer3D>

      {/* Z = -350, Y = +340, rotX = 78deg: Perspective Architectural Floor Grid */}
      <CameraLayer3D x={0} y={340} z={-350} rotX={78} scale={2.4}>
        <div
          style={{
            width: 1800,
            height: 1400,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(140,190,255,0.16) 0px, rgba(140,190,255,0.16) 1px, transparent 1px, transparent 64px), repeating-linear-gradient(90deg, rgba(140,190,255,0.16) 0px, rgba(140,190,255,0.16) 1px, transparent 1px, transparent 64px)",
            maskImage: "radial-gradient(ellipse 68% 64% at 50% 50%, #000 18%, transparent 78%)",
            WebkitMaskImage: "radial-gradient(ellipse 68% 64% at 50% 50%, #000 18%, transparent 78%)",
          }}
        />
      </CameraLayer3D>

      {/* Z = -320: Midground-Left Subject B (Archival Evidence Card, rotY = +14deg) */}
      <CameraLayer3D x={isVertical ? -220 : -340} y={-30} z={-320} rotY={14}>
        <div
          style={{
            padding: "28px 36px",
            borderRadius: 16,
            border: "1.5px solid rgba(180,225,255,0.34)",
            backgroundColor: "rgba(16, 22, 34, 0.88)",
            boxShadow: "0 28px 68px rgba(0,0,0,0.78)",
            minWidth: 340,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: "#7CC4FF",
              marginBottom: 10,
            }}
          >
            {stripBannedDashes(subjectBTitle)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 32,
              fontWeight: 900,
              color: "#F6F7F9",
              lineHeight: 1.05,
            }}
          >
            {stripBannedDashes(subjectBSub)}
          </div>
        </div>
      </CameraLayer3D>

      {/* Z = -220: Midground Bokeh & Atmospheric Haze Plane */}
      <CameraLayer3D z={-220} scale={1.35}>
        <AbsoluteFill>
          <Img
            src={getV9AssetSrc("golden_bokeh_dust_motes_screen")}
            style={{
              ...getV9AssetStyle("golden_bokeh_dust_motes_screen", 0.24),
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      </CameraLayer3D>

      {/* Z = +380: Foreground Subject A (Dark-Glass Filing Card, rotY = -14deg) */}
      <CameraLayer3D x={isVertical ? 220 : 360} y={40} z={380} rotY={-14}>
        <div
          style={{
            padding: "24px 32px",
            borderRadius: 16,
            border: "1.5px solid rgba(255, 59, 29, 0.55)",
            backgroundColor: "rgba(12, 14, 22, 0.86)",
            boxShadow: "0 28px 72px rgba(0,0,0,0.85)",
            minWidth: 320,
          }}
        >
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 38,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              marginBottom: 8,
            }}
          >
            {stripBannedDashes(subjectATitle)}
          </div>
          <div
            style={{
              display: "inline-block",
              padding: "6px 14px",
              borderRadius: 8,
              backgroundColor: "#FF3B1D",
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 900,
              fontSize: 15,
              letterSpacing: "0.14em",
              color: "#FFFFFF",
            }}
          >
            {stripBannedDashes(subjectASub)}
          </div>
        </div>
      </CameraLayer3D>

      {/* Z = +520: Golden Bokeh Dust Motes */}
      <CameraLayer3D z={520} scale={1.15}>
        <AbsoluteFill>
          <Img
            src={getV9AssetSrc("golden_bokeh_dust_motes_screen")}
            style={{
              ...getV9AssetStyle("golden_bokeh_dust_motes_screen", 0.36),
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      </CameraLayer3D>
    </NullCamera3D>
  );
};
