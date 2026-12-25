import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { blur } from "@remotion/effects/blur";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { aeOvershootScale, aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — SPATIAL GLASS BENTO (LOCAL FRAME DRIVEN, <=32F LOCK)
// Location: .\engine\primitives\doc_v9\SpatialGlassBento.tsx
// ============================================================================

export const SPATIAL_BENTO_BG_BLUR = [blur({ radius: 10 })];

export interface BentoCardMetric {
  readonly label: string;
  readonly valueEnd: number;
  readonly decimals?: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly accentColor?: string;
}

export interface SpatialGlassBentoProps {
  title: string;
  cards: BentoCardMetric[];
  sparklinePath?: string;
  startFrame?: number;
  tiltDeg?: { rotateX?: number; rotateY?: number };
}

export const SpatialGlassBento: React.FC<SpatialGlassBentoProps> = ({
  title,
  cards,
  sparklinePath = "M 12 132 C 84 126, 128 88, 196 92 C 264 96, 316 42, 392 48 C 446 52, 476 22, 504 16",
  startFrame = 0,
  tiltDeg = { rotateX: 8, rotateY: -7 },
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;

  // Finishes cleanly within 32 frames from local frame 0 inside <Sequence>
  const rel = Math.max(0, frame - startFrame);
  const p = aeSnap(Math.min(1, rel / 32));
  const entryScale = aeOvershootScale(Math.min(1, rel / 14), 0.92, 1.03);
  const evolved = evolvePath(p, sparklinePath);
  const pathLen = getLength(sparklinePath);
  const endPt = getPointAtLength(sparklinePath, Math.max(0, Math.min(pathLen, pathLen * p)));

  // Slow 3D perspective camera drift across hold
  const driftRx = (tiltDeg.rotateX ?? 8) + interpolate(rel, [0, Math.max(1, durationInFrames)], [0, -3.5], { extrapolateRight: "clamp" });
  const driftRy = (tiltDeg.rotateY ?? -7) + interpolate(rel, [0, Math.max(1, durationInFrames)], [0, 4.5], { extrapolateRight: "clamp" });
  const camZoom = interpolate(rel, [0, Math.max(1, durationInFrames)], [1.0, 1.05], { extrapolateRight: "clamp" });
  const endPulse = 1 + 0.25 * Math.sin(rel * 0.25);

  const areaPath = `${sparklinePath} L 504 150 L 12 150 Z`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D14", overflow: "hidden" }}>
      {/* Blurred Aurora Mesh Dark Satin Plate */}
      <AbsoluteFill style={{ filter: "blur(6px)", transform: `scale(${(1.06 * camZoom).toFixed(4)})` }}>
        <Img
          src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Precision Halftone Dot Matrix Overlay */}
      <AbsoluteFill style={getV9AssetStyle("halftone_dot_matrix_overlay", 0.35)}>
        <Img
          src={getV9AssetSrc("halftone_dot_matrix_overlay")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          perspective: 1400,
        }}
      >
        <div
          style={{
            width: isVertical ? "88%" : "76%",
            transform: `scale(${(entryScale * camZoom).toFixed(4)}) rotateX(${driftRx.toFixed(2)}deg) rotateY(${driftRy.toFixed(2)}deg)`,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 40 : 50,
              color: "#F5F7FA",
              letterSpacing: "-0.03em",
            }}
          >
            {stripBannedDashes(title)}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isVertical ? "1fr" : `repeat(${Math.min(3, cards.length)}, 1fr)`,
              gap: 20,
            }}
          >
            {cards.map((c, idx) => {
              const rawVal = c.valueEnd * p;
              const val =
                c.decimals && c.decimals > 0
                  ? rawVal.toFixed(c.decimals)
                  : Math.round(rawVal).toLocaleString("en-US");
              const accent = c.accentColor ?? "#3B82F6";
              return (
                <div
                  key={idx}
                  style={{
                    padding: "26px 28px",
                    borderRadius: 20,
                    backgroundColor: "rgba(20, 24, 36, 0.64)",
                    backdropFilter: "blur(18px)",
                    borderTop: "1.5px solid rgba(255, 255, 255, 0.38)",
                    borderLeft: "1.5px solid rgba(255, 255, 255, 0.32)",
                    borderRight: "1px solid rgba(255, 255, 255, 0.14)",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.14)",
                    boxShadow: "0 22px 48px rgba(0, 0, 0, 0.48)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 17,
                      fontWeight: 800,
                      color: accent,
                      letterSpacing: "0.08em",
                    }}
                  >
                    {stripBannedDashes(c.label)}
                  </span>
                  <div
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 900,
                      fontSize: isVertical ? 44 : 52,
                      color: "#FFFFFF",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {c.prefix ?? ""}
                    {val}
                    {c.suffix ?? ""}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Glowing Animated Multi-Point Telemetry Curve + Gradient Area Fill + Pulsing End Dot */}
          <div
            style={{
              padding: "24px 30px",
              borderRadius: 20,
              backgroundColor: "rgba(18, 22, 34, 0.68)",
              backdropFilter: "blur(18px)",
              borderTop: "1.5px solid rgba(255, 255, 255, 0.35)",
              borderLeft: "1.5px solid rgba(255, 255, 255, 0.28)",
              borderRight: "1px solid rgba(255, 255, 255, 0.12)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 22px 48px rgba(0, 0, 0, 0.48)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'JetBrains Mono', monospace", fontSize: 16, fontWeight: 700, color: "rgba(255,255,255,0.72)" }}>
              <span>SYSTEM INTEGRATION TELEMETRY</span>
              <span style={{ color: "#00E5FF" }}>LIVE FEED</span>
            </div>
            <svg width="100%" height="155" viewBox="0 0 516 155" preserveAspectRatio="none">
              <defs>
                <linearGradient id="nj-v9-bento-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="12" y1="50" x2="504" y2="50" stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
              <line x1="12" y1="100" x2="504" y2="100" stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
              <path d={areaPath} fill="url(#nj-v9-bento-area)" opacity={p} />
              <path
                d={sparklinePath}
                fill="none"
                stroke="#00E5FF"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={evolved.strokeDasharray}
                strokeDashoffset={evolved.strokeDashoffset}
              />
              {endPt && (
                <>
                  <circle cx={endPt.x} cy={endPt.y} r={14 * endPulse} fill="rgba(0,229,255,0.28)" />
                  <circle cx={endPt.x} cy={endPt.y} r="7" fill="#FFFFFF" stroke="#00E5FF" strokeWidth="4" />
                </>
              )}
            </svg>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
