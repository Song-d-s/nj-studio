import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #56 MULTI-LINE COMPARISON GRAPH
// Location: .\engine\primitives\doc_v9\MultiLineComparisonGraph.tsx
// ============================================================================

export interface MultiLineComparisonGraphProps {
  title?: string;
  seriesALabel?: string;
  seriesBLabel?: string;
  theme?: "claude_light" | "obsidian_dark";
  startFrame?: number;
}

export const MultiLineComparisonGraph: React.FC<MultiLineComparisonGraphProps> = ({
  title = "SOLE SOURCE VS COMPETITIVE SPEND",
  seriesALabel = "SOLE SOURCE   $29.9M",
  seriesBLabel = "COMPETITIVE   $4.2M",
  theme = "obsidian_dark",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));
  const isLight = theme === "claude_light";

  const pathA = "M 100 420 L 340 400 L 580 350 L 820 220 L 1060 130 L 1340 72";
  const pathB = "M 100 430 L 340 425 L 580 410 L 820 405 L 1060 398 L 1340 390";
  const divArea =
    "M 100 420 L 340 400 L 580 350 L 820 220 L 1060 130 L 1340 72 L 1340 390 L 1060 398 L 820 405 L 580 410 L 340 425 L 100 430 Z";

  const evA = evolvePath(p, pathA);
  const evB = evolvePath(p, pathB);
  const headA = getPointAtLength(pathA, getLength(pathA) * p);
  const headB = getPointAtLength(pathB, getLength(pathB) * p);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLight ? "#F5F2EB" : "#07090F",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 44px 360px" : "70px 120px",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc(isLight ? "claude_warm_alabaster_editorial_canvas" : "aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }}
      />

      <div style={{ position: "relative", width: "100%", maxWidth: 1460 }}>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 34 : 44, color: isLight ? "#181715" : "#F5F7FA", marginBottom: 24 }}>
          {stripBannedDashes(title)}
        </div>

        <svg viewBox="0 0 1440 480" style={{ width: "100%", height: isVertical ? 360 : 440, overflow: "visible" }}>
          {[120, 240, 360].map((y) => (
            <line key={y} x1="80" y1={y} x2="1360" y2={y} stroke={isLight ? "rgba(24,23,21,0.12)" : "rgba(255,255,255,0.09)"} strokeDasharray="6 6" />
          ))}

          {/* Shaded divergence area */}
          <path d={divArea} fill="rgba(255, 59, 29, 0.16)" opacity={p} />

          <path d={pathB} fill="none" stroke="#4C7CA8" strokeWidth="5" strokeLinecap="round" strokeDasharray={evB.strokeDasharray} strokeDashoffset={evB.strokeDashoffset} />
          <path d={pathA} fill="none" stroke="#FF3B1D" strokeWidth="6" strokeLinecap="round" strokeDasharray={evA.strokeDasharray} strokeDashoffset={evA.strokeDashoffset} style={{ filter: "drop-shadow(0 0 14px rgba(255,59,29,0.55))" }} />

          {/* Inflection callout pin at x=580 */}
          {p > 0.4 && (
            <g opacity={Math.min(1, (p - 0.4) * 2)}>
              <circle cx="580" cy="350" r="8" fill="#FFFFFF" stroke="#FF3B1D" strokeWidth="3.5" />
              <line x1="580" y1="350" x2="580" y2="275" stroke="#FF3B1D" strokeWidth="2" />
              <rect x="475" y="232" width="210" height="40" rx="8" fill="#121622" stroke="#FF3B1D" strokeWidth="1.5" />
              <text x="580" y="258" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="JetBrains Mono, monospace">
                MOD P00006 SPLIT
              </text>
            </g>
          )}

          {headA && (
            <g>
              <circle cx={headA.x} cy={headA.y} r="8" fill="#FFFFFF" stroke="#FF3B1D" strokeWidth="3.5" />
              <text x={headA.x - 10} y={headA.y - 18} textAnchor="end" fill="#FF3B1D" fontSize="18" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                {stripBannedDashes(seriesALabel)}
              </text>
            </g>
          )}
          {headB && (
            <g>
              <circle cx={headB.x} cy={headB.y} r="7" fill="#FFFFFF" stroke="#4C7CA8" strokeWidth="3" />
              <text x={headB.x - 10} y={headB.y + 30} textAnchor="end" fill="#9CC8F5" fontSize="18" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                {stripBannedDashes(seriesBLabel)}
              </text>
            </g>
          )}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
