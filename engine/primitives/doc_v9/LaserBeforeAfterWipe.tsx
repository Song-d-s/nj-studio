import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 3. LaserBeforeAfterWipe.tsx
// ============================================================================

export interface LaserBeforeAfterWipeProps {
  beforeLabel?: string;
  afterLabel?: string;
  startFrame?: number;
}

export const LaserBeforeAfterWipe: React.FC<LaserBeforeAfterWipeProps> = ({
  beforeLabel = "RAW LEGACY STATE // DOCKED",
  afterLabel = "APEX REAPER V6 // ACTIVE",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 30));
  const splitPct = p * 100;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070A", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", width: isVertical ? 960 : 1200, height: isVertical ? 1300 : 800, borderRadius: 24, overflow: "hidden", border: "1px solid rgba(245,184,46,0.25)" }}>
        
        {/* Before Layer (Left / Dimmed) */}
        <AbsoluteFill style={{ backgroundColor: "#111318", padding: 60, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#FF4D4D", fontSize: 16, letterSpacing: "0.2em", marginBottom: 16 }}>
            {stripBannedDashes(beforeLabel)}
          </div>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 64, color: "#666B78", lineHeight: 1.05 }}>
            UNOPTIMIZED CODE<br />HIGH LATENCY FLUIDITY<br />STATIC ARTIFACTS
          </div>
        </AbsoluteFill>

        {/* After Layer (Right / Clip revealed by scanner beam) */}
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${100 - splitPct}%)`, backgroundColor: "#0D0E13", padding: 60, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#F5B82E", fontSize: 16, letterSpacing: "0.2em", marginBottom: 16 }}>
            {stripBannedDashes(afterLabel)}
          </div>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 64, color: "#FFFFFF", lineHeight: 1.05, textShadow: "0 10px 30px rgba(245,184,46,0.3)" }}>
            APEX COMPOSITOR<br />60FPS ZERO JITTER<br />GOLDEN REAPER SPEC
          </div>
        </div>

        {/* Glowing Laser Scan Line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${splitPct}%`,
            width: 4,
            backgroundColor: "#F5B82E",
            boxShadow: "0 0 25px 6px #F5B82E, 0 0 50px 15px rgba(245,184,46,0.5)",
            zIndex: 10,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
