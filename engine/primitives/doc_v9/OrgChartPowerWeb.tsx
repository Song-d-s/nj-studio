import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #34 ORG CHART POWER WEB (FROSTED GLASS + LIGHT PACKETS)
// Location: .\engine\primitives\doc_v9\OrgChartPowerWeb.tsx
// ============================================================================

export interface OrgEntityNode {
  title: string;
  sublabel: string;
  accent?: string;
}

export interface OrgChartPowerWebProps {
  root?: OrgEntityNode;
  childrenNodes?: [OrgEntityNode, OrgEntityNode, OrgEntityNode];
  startFrame?: number;
}

export const OrgChartPowerWeb: React.FC<OrgChartPowerWebProps> = ({
  root = { title: "FEDERAL AGENCY", sublabel: "$29.9M OBLIGATION", accent: "#F5B82E" },
  childrenNodes = [
    { title: "PRIME CONTRACTOR", sublabel: "MOD P00006", accent: "#FF3B1D" },
    { title: "ONTOLOGY CORE", sublabel: "IMMIGRATIONOS", accent: "#00E5FF" },
    { title: "FIELD UNITS", sublabel: "2027 FOLLOW ON", accent: "#FF3B1D" },
  ],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeHeavySnap(Math.min(1, rel / 18));
  const pktProgress = (rel % 36) / 36;

  const lines = isVertical
    ? [
        "M 540 380 L 540 500 L 200 500 L 200 620",
        "M 540 380 L 540 620",
        "M 540 380 L 540 500 L 880 500 L 880 620",
      ]
    : [
        "M 960 300 L 960 430 L 380 430 L 380 580",
        "M 960 300 L 960 580",
        "M 960 300 L 960 430 L 1540 430 L 1540 580",
      ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.7 }}
      />
      <Img
        src={getV9AssetSrc("halftone_dot_matrix_overlay")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.14, mixBlendMode: "screen" }}
      />

      <svg
        viewBox={isVertical ? "0 0 1080 1920" : "0 0 1920 1080"}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        {lines.map((d, i) => {
          const ev = evolvePath(p, d);
          const len = getLength(d);
          const pt = getPointAtLength(d, Math.max(0, Math.min(len, len * pktProgress)));
          const color = i === 1 ? "#F5B82E" : "#FF3B1D";
          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth="4.5"
                strokeDasharray={ev.strokeDasharray}
                strokeDashoffset={ev.strokeDashoffset}
                style={{ filter: `drop-shadow(0 0 10px ${color})` }}
              />
              {pt && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="7"
                  fill="#FFFFFF"
                  stroke={color}
                  strokeWidth="3"
                  style={{ filter: `drop-shadow(0 0 12px ${color})` }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Frosted Glass Root Entity */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 230 : 140,
          left: "50%",
          transform: `translateX(-50%) scale(${(0.84 + 0.16 * p).toFixed(4)})`,
          width: isVertical ? 460 : 480,
          padding: "24px 30px",
          borderRadius: 16,
          backgroundColor: "rgba(18, 22, 34, 0.78)",
          backdropFilter: "blur(18px)",
          borderTop: "1.5px solid rgba(255,255,255,0.45)",
          border: `1.5px solid ${root.accent ?? "#F5B82E"}`,
          textAlign: "center",
          boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 28, color: "#FFFFFF" }}>
          {stripBannedDashes(root.title)}
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 16, color: root.accent ?? "#F5B82E", marginTop: 6 }}>
          {stripBannedDashes(root.sublabel)}
        </div>
      </div>

      {/* 3 Frosted Glass Child Entities */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 620 : 580,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: isVertical ? 20 : 80,
          padding: "0 36px",
        }}
      >
        {childrenNodes.map((node, idx) => {
          const cp = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 4) / 16)));
          const accent = node.accent ?? "#FF3B1D";
          return (
            <div
              key={idx}
              style={{
                width: isVertical ? 290 : 420,
                padding: isVertical ? "20px 14px" : "26px 28px",
                borderRadius: 16,
                backgroundColor: "rgba(18, 22, 34, 0.78)",
                backdropFilter: "blur(18px)",
                borderTop: "1.5px solid rgba(255,255,255,0.45)",
                border: `1.5px solid ${accent}`,
                textAlign: "center",
                boxShadow: "0 24px 56px rgba(0,0,0,0.68)",
                transform: `scale(${(0.82 + 0.18 * cp).toFixed(4)})`,
                opacity: cp,
              }}
            >
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 20 : 25, color: "#FFFFFF" }}>
                {stripBannedDashes(node.title)}
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: isVertical ? 13 : 16, color: accent, marginTop: 6 }}>
                {stripBannedDashes(node.sublabel)}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
