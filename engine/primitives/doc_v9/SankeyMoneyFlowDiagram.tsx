import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #49 SANKEY MONEY FLOW DIAGRAM
// Location: .\engine\primitives\doc_v9\SankeyMoneyFlowDiagram.tsx
// ============================================================================

export interface SankeyBucket {
  label: string;
  pct: string;
  color: string;
}

export interface SankeyMoneyFlowDiagramProps {
  sourceLabel?: string;
  sourceTotal?: string;
  buckets?: [SankeyBucket, SankeyBucket, SankeyBucket];
  startFrame?: number;
}

export const SankeyMoneyFlowDiagram: React.FC<SankeyMoneyFlowDiagramProps> = ({
  sourceLabel = "TOTAL CEILING",
  sourceTotal = "$59.8M",
  buckets = [
    { label: "CORE ONTOLOGY", pct: "50%", color: "#FF3B1D" },
    { label: "FIELD DEPLOY", pct: "32%", color: "#F5B82E" },
    { label: "MAINTENANCE", pct: "18%", color: "#00E5FF" },
  ],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));

  const ribbons = [
    { d: "M 360 440 C 660 440, 740 200, 1080 200", w: 46 },
    { d: "M 360 460 C 680 460, 740 460, 1080 460", w: 32 },
    { d: "M 360 480 C 660 480, 740 720, 1080 720", w: 22 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <svg
        viewBox="0 0 1560 920"
        style={{ width: isVertical ? "94%" : "86%", height: "auto", overflow: "visible" }}
      >
        {ribbons.map((r, idx) => {
          const ev = evolvePath(p, r.d);
          const col = buckets[idx].color;
          return (
            <path
              key={idx}
              d={r.d}
              fill="none"
              stroke={col}
              strokeWidth={r.w}
              strokeOpacity="0.62"
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
              style={{ filter: `drop-shadow(0 0 18px ${col}55)` }}
            />
          );
        })}

        {/* Source Block */}
        <rect x="60" y="370" width="300" height="170" rx="18" fill="#141824" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
        <text x="210" y="430" textAnchor="middle" fill="#9AA7BA" fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          {stripBannedDashes(sourceLabel)}
        </text>
        <text x="210" y="492" textAnchor="middle" fill="#FFFFFF" fontSize="48" fontWeight="900" fontFamily="Montserrat, sans-serif">
          {stripBannedDashes(sourceTotal)}
        </text>

        {/* 3 Funded Buckets */}
        {[200, 460, 720].map((cy, idx) => {
          const b = buckets[idx];
          return (
            <g key={idx} opacity={p}>
              <rect x="1080" y={cy - 68} width="410" height="136" rx="16" fill="#121622" stroke={b.color} strokeWidth="2" />
              <text x="1116" y={cy - 10} fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Montserrat, sans-serif">
                {stripBannedDashes(b.label)}
              </text>
              <text x="1116" y={cy + 34} fill={b.color} fontSize="28" fontWeight="900" fontFamily="JetBrains Mono, monospace">
                {stripBannedDashes(b.pct)}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
