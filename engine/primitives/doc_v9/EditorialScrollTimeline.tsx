import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #59 EDITORIAL SCROLL TIMELINE (MULTI-YEAR SPINE)
// Location: .\engine\primitives\doc_v9\EditorialScrollTimeline.tsx
// ============================================================================

export interface TimelineMilestone {
  year: string;
  label: string;
  side: "top" | "bottom";
  active?: boolean;
}

export interface EditorialScrollTimelineProps {
  milestones?: TimelineMilestone[];
  startFrame?: number;
}

const DEFAULT_MILESTONES: TimelineMilestone[] = [
  { year: "2020", label: "LEGACY ICM", side: "top" },
  { year: "2022", label: "DATA SILOS", side: "bottom" },
  { year: "2024", label: "PILOT SCOPE", side: "top" },
  { year: "2025", label: "$29.9M AWARD", side: "bottom", active: true },
  { year: "2027", label: "FOLLOW ON", side: "top" },
];

export const EditorialScrollTimeline: React.FC<EditorialScrollTimelineProps> = ({
  milestones = DEFAULT_MILESTONES,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const scrubP = aeExpoOut(Math.min(1, rel / 22));
  const panX = (0.5 - scrubP) * (isVertical ? 140 : 180);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090E", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `translateX(${panX.toFixed(1)}px)`,
        }}
      >
        <div style={{ position: "relative", width: isVertical ? 960 : 1580, height: 520, display: "flex", alignItems: "center" }}>
          {/* Horizontal Spine + Dense Ruler Ticks */}
          <div style={{ position: "relative", width: "100%", height: 4, backgroundColor: "rgba(255,255,255,0.35)" }}>
            <div style={{ width: `${(scrubP * 76).toFixed(1)}%`, height: "100%", backgroundColor: "#FF3B1D", boxShadow: "0 0 18px #FF3B1D" }} />
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", display: "flex", justifyContent: "space-between", pointerEvents: "none" }}>
            {Array.from({ length: 41 }, (_, i) => (
              <div key={i} style={{ width: i % 8 === 0 ? 3 : 1.5, height: i % 8 === 0 ? 32 : 14, backgroundColor: "rgba(255,255,255,0.42)", marginTop: i % 8 === 0 ? -16 : -7 }} />
            ))}
          </div>

          {/* Glowing Vermilion Playhead */}
          <div
            style={{
              position: "absolute",
              left: `${(scrubP * 76).toFixed(1)}%`,
              top: "18%",
              bottom: "18%",
              width: 3,
              backgroundColor: "#FF3B1D",
              boxShadow: "0 0 20px #FF3B1D",
            }}
          />

          {/* Pinned Archival Milestone Cards Above & Below Spine */}
          {milestones.map((m, idx) => {
            const xPct = 8 + idx * 21;
            const pop = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 3) / 14)));
            const isTop = m.side === "top";
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${xPct}%`,
                  top: "50%",
                  transform: `translate(-50%, ${isTop ? "-155px" : "60px"}) scale(${(0.84 + 0.16 * pop).toFixed(4)})`,
                  opacity: pop,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    padding: "16px 22px",
                    borderRadius: 10,
                    backgroundColor: m.active ? "#FF3B1D" : "#F4EFE3",
                    color: m.active ? "#FFFFFF" : "#161513",
                    boxShadow: m.active ? "0 0 32px rgba(255,59,29,0.55)" : "0 18px 40px rgba(0,0,0,0.55)",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                  }}
                >
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 15 }}>
                    {stripBannedDashes(m.year)}
                  </div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 22, marginTop: 4 }}>
                    {stripBannedDashes(m.label)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
