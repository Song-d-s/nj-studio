/**
 * NJ Studio OS v13.2 - Reusable CSS 3D Poster Corridor Engine Module
 * Deterministic CSS 3D perspective stage (perspective: 1050px, preserve-3d) with Remotion <Img>,
 * Z-proximity lighting, golden reflective floor sheen, and deterministic volumetric dust motes.
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { violentSnap, whipZoom } from "../v11/SpeedGraphCurves";

export interface PosterCorridor3DProps {
  posterSrcs: string[];
  width?: number;
  height?: number;
  durationFrames?: number;
  accentColor?: string;
  floorColor?: string;
  whipFrames?: number[];
  showBottomPill?: boolean;
}

const POSTER_Z_DEPTHS = [-180, -520, -860, -1200, -1540] as const;
const POSTER_WIDTH = 340;
const POSTER_HEIGHT = 480;

const DUST_MOTES = [
  { xPct: 24, yStart: 62, speedY: -0.055, size: 5, baseAlpha: 0.48 },
  { xPct: 38, yStart: 54, speedY: -0.04, speedX: 0.015, size: 4, baseAlpha: 0.38 },
  { xPct: 51, yStart: 68, speedY: -0.065, speedX: -0.01, size: 6, baseAlpha: 0.52 },
  { xPct: 64, yStart: 58, speedY: -0.045, speedX: 0.012, size: 4, baseAlpha: 0.42 },
  { xPct: 76, yStart: 64, speedY: -0.05, speedX: -0.015, size: 5, baseAlpha: 0.45 },
  { xPct: 44, yStart: 74, speedY: -0.038, speedX: 0.01, size: 3, baseAlpha: 0.35 },
  { xPct: 58, yStart: 70, speedY: -0.048, speedX: -0.012, size: 4, baseAlpha: 0.4 },
] as const;

export const PosterCorridor3D: React.FC<PosterCorridor3DProps> = ({
  posterSrcs,
  durationFrames = 300,
  accentColor = "#FFD43B",
  whipFrames = [35, 85, 135, 185, 235],
}) => {
  const frame = useCurrentFrame();
  const glideEnd = Math.min(285, Math.max(1, durationFrames - 15));

  // Smooth SpeedGraphCurves cameraZ glide from 0 -> 1750px across frames 0..285
  let cameraZ: number;
  if (frame <= glideEnd) {
    const u = Math.max(0, Math.min(1, frame / glideEnd));
    let whipBoost = 0;
    for (const wf of whipFrames) {
      const dt = frame - wf;
      if (dt >= -6 && dt <= 12) {
        const { value } = whipZoom((dt + 6) / 18);
        whipBoost += (value - 0.5) * 34;
      }
    }
    cameraZ = interpolate(u, [0, 1], [0, 1750]) + whipBoost;
  } else {
    const accelT = Math.min(
      1,
      (frame - glideEnd) / Math.max(1, durationFrames - glideEnd)
    );
    const snap = violentSnap(accelT);
    cameraZ = interpolate(snap, [0, 1], [1750, 2150]);
  }

  const flareBoost =
    frame >= glideEnd - 20
      ? interpolate(frame, [glideEnd - 20, durationFrames - 1], [1, 1.85], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const posters = posterSrcs.slice(0, 5);

  return (
    <AbsoluteFill
      style={{
        zIndex: 2,
        perspective: "1050px",
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Converging CSS 3D corridor floor/wall perspective lines (zero wavy lines) */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {[
          { left: "0%", top: "12%", angle: 25, origin: "0% 0%" },
          { left: "100%", top: "12%", angle: -25, origin: "100% 0%" },
          { left: "0%", top: "84%", angle: -27, origin: "0% 100%" },
          { left: "100%", top: "84%", angle: 27, origin: "100% 100%" },
        ].map((beam, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: beam.left,
              top: beam.top,
              width: 780,
              height: 2,
              transformOrigin: beam.origin,
              transform: `${idx % 2 === 1 ? "translateX(-100%) " : ""}rotate(${beam.angle}deg)`,
              background:
                idx % 2 === 0
                  ? `linear-gradient(90deg, ${accentColor}AA 0%, ${accentColor}22 72%, transparent 100%)`
                  : `linear-gradient(270deg, ${accentColor}AA 0%, ${accentColor}22 72%, transparent 100%)`,
              boxShadow: `0 0 12px ${accentColor}55`,
            }}
          />
        ))}

        {/* Reflective dark corridor floor plane + subtle golden reflection strip */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255, 212, 59, 0.06) 0%, rgba(6, 8, 14, 0.72) 28%, rgba(6, 8, 14, 0.92) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "18%",
            right: "18%",
            top: "52%",
            bottom: "8%",
            background:
              "radial-gradient(ellipse at 50% 15%, rgba(255, 212, 59, 0.24) 0%, rgba(245, 158, 11, 0.08) 45%, transparent 78%)",
          }}
        />
      </AbsoluteFill>

      {/* Warm radial gold vanishing flare at 50% 50% */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,212,59,0.55) 0%, rgba(245,158,11,0.12) 32%, transparent 65%)",
          transform: `scale(${flareBoost})`,
          transformOrigin: "50% 50%",
        }}
      />

      {/* Deterministic volumetric gold dust motes (linear drift, zero sine waves) */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {DUST_MOTES.map((mote, idx) => {
          const yPos = mote.yStart + frame * mote.speedY;
          const xPos = mote.xPct + frame * ("speedX" in mote ? mote.speedX : 0);
          const alpha =
            mote.baseAlpha *
            interpolate(frame, [0, 20, durationFrames - 20, durationFrames], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${xPos}%`,
                top: `${yPos}%`,
                width: mote.size,
                height: mote.size,
                borderRadius: 999,
                backgroundColor: accentColor,
                opacity: alpha,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* CSS 3D world container translating along +Z toward the viewer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `translate3d(0px, 0px, ${cameraZ.toFixed(2)}px)`,
        }}
      >
        {posters.map((src, i) => {
          const isLeft = i % 2 === 0;
          const xPx = isLeft ? -290 : 290;
          const rotateYDeg = isLeft ? 34 : -34;
          const baseZ = POSTER_Z_DEPTHS[i];
          const effectiveZ = baseZ + cameraZ;

          // Z-proximity lighting: atmospheric depth fade in distance, brighter + stronger gold rim near lens
          const depthAlpha =
            effectiveZ < -900
              ? interpolate(effectiveZ, [-1600, -900], [0.72, 1.0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1.0;

          const nearBoost = interpolate(effectiveZ, [-550, 180], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const brightness = (0.92 + 0.14 * nearBoost).toFixed(3);
          const rimGlowAlpha = (0.28 + 0.38 * nearBoost).toFixed(2);
          const rimBlurPx = Math.round(28 + 20 * nearBoost);

          const passOpacity =
            effectiveZ > 420
              ? interpolate(effectiveZ, [420, 720], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;

          return (
            <div
              key={`${i}-${src}`}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: POSTER_WIDTH,
                height: POSTER_HEIGHT,
                marginLeft: -POSTER_WIDTH / 2,
                marginTop: -POSTER_HEIGHT / 2 - 45,
                transformStyle: "preserve-3d",
                transform: `translate3d(${xPx}px, 0px, ${baseZ}px) rotateY(${rotateYDeg}deg)`,
                opacity: passOpacity * depthAlpha,
                filter: `brightness(${brightness})`,
                borderRadius: 18,
                border: `3px solid ${accentColor}`,
                boxShadow: `0 0 ${rimBlurPx}px rgba(255, 212, 59, ${rimGlowAlpha}), 0 24px 48px rgba(0, 0, 0, 0.78)`,
                backgroundColor: "#0B0E17",
                overflow: "hidden",
              }}
            >
              <Img
                src={src}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              {/* Subtle specular glass rim */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, transparent 45%)",
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
