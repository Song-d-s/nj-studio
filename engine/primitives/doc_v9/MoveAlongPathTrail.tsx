import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength, getPointAtLength, getTangentAtLength } from "@remotion/paths";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #69 MOVE ALONG PATH TRAIL (AUTO-ROTATE BEZIER MARKER)
// Location: .\engine\primitives\doc_v9\MoveAlongPathTrail.tsx
// ============================================================================

export interface MoveAlongPathTrailProps {
  title?: string;
  startFrame?: number;
}

const ROUTE_PATH = "M 140 760 C 420 280, 820 820, 1140 340 S 1580 560, 1780 260";

export const MoveAlongPathTrail: React.FC<MoveAlongPathTrailProps> = ({
  title = "SIGNAL ROUTING VECTOR",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 28));

  const totalLen = getLength(ROUTE_PATH);
  const currentLen = Math.max(1, p * totalLen);
  const pt = getPointAtLength(ROUTE_PATH, currentLen) ?? { x: 140, y: 760 };
  const tan = getTangentAtLength(ROUTE_PATH, currentLen) ?? { x: 1, y: 0 };
  const angleDeg = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080B10", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("dark_topo_map_surface_blank")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
      />
      <AbsoluteFill style={{ backgroundColor: "rgba(6, 9, 15, 0.42)" }} />

      <div
        style={{
          position: "absolute",
          top: isVertical ? 220 : 88,
          left: isVertical ? 56 : 110,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: "0.14em",
          color: "#7CEBFF",
        }}
      >
        {stripBannedDashes(title)}
      </div>

      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <filter id="njTrailGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faint Base Guide */}
        <path d={ROUTE_PATH} fill="none" stroke="rgba(124,235,255,0.16)" strokeWidth={4} strokeDasharray="10 12" />

        {/* Luminous Trail */}
        <path
          d={ROUTE_PATH}
          fill="none"
          stroke="#00E5FF"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen - currentLen}
          filter="url(#njTrailGlow)"
        />

        {/* Auto-Steered Vector Arrowhead Marker */}
        <g transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angleDeg.toFixed(2)})`}>
          <polygon points="24,0 -14,-13 -6,0 -14,13" fill="#FFFFFF" stroke="#FF3B1D" strokeWidth={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
