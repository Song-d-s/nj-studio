import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 4. StickyRailScrollShowcase.tsx
// ============================================================================

export interface StickyRailScrollShowcaseProps {
  title?: string;
  startFrame?: number;
}

export const StickyRailScrollShowcase: React.FC<StickyRailScrollShowcaseProps> = ({
  title = "REAPER V6 ARCHITECTURE",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 30));
  const activeIndex = Math.min(3, Math.floor(rel / 25));

  const items = [
    { id: "01", label: "FLUTED GLASS LOUVERS", desc: "14 vertical frosted reeded columns with specular rim lighting." },
    { id: "02", label: "GOLDEN WIREFRAME STROKE", desc: "Vector path dash-offset animation settling into crisp fill." },
    { id: "03", label: "LASER SCANNER WIPE", desc: "Real-time comparative split with radiant beam glow." },
    { id: "04", label: "STICY RAIL PROTOCOL", desc: "Synchronized vertical navigation with active gold indicators." },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B", padding: isVertical ? 60 : 80, display: "flex", flexDirection: isVertical ? "column" : "row", gap: 40 }}>
      {/* Sticky Left Rail */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#F5B82E", fontSize: 14, letterSpacing: "0.25em", marginBottom: 12 }}>
          STORY RAIL SYSTEM
        </div>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 48 : 56, color: "#FFFFFF", lineHeight: 1.05, marginBottom: 24 }}>
          {stripBannedDashes(title)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 20px",
                  borderRadius: 12,
                  backgroundColor: isActive ? "rgba(245,184,46,0.12)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${isActive ? "#F5B82E" : "rgba(255,255,255,0.06)"}`,
                  transform: `translateX(${(isActive ? 12 : 0) * p}px)`,
                  transition: "all 0.3s ease",
                }}
              >
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: isActive ? "#F5B82E" : "#666B78", fontSize: 16 }}>
                  {item.id}
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, color: isActive ? "#FFFFFF" : "#8A8F98", fontSize: 18 }}>
                  {stripBannedDashes(item.label)}
                </div>
                {isActive && <div style={{ marginLeft: "auto", color: "#F5B82E", fontSize: 18 }}>→</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Scrolling Card Stack */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={item.id}
              style={{
                padding: 32,
                borderRadius: 16,
                backgroundColor: "#111215",
                border: `1px solid ${isActive ? "rgba(245,184,46,0.4)" : "rgba(255,255,255,0.08)"}`,
                opacity: isActive ? 1 : 0.4,
                transform: `scale(${isActive ? 1.02 : 0.98})`,
                boxShadow: isActive ? "0 15px 40px rgba(245,184,46,0.15)" : "none",
              }}
            >
              <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#F5B82E", fontSize: 13, letterSpacing: "0.2em", marginBottom: 8 }}>
                MODULE {item.id} // SECURE
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, color: "#FFFFFF", fontSize: 24, marginBottom: 12 }}>
                {stripBannedDashes(item.label)}
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", color: "#A0A5B0", fontSize: 16, lineHeight: 1.5 }}>
                {stripBannedDashes(item.desc)}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
