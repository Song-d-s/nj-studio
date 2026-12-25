import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 5. DottedParticleHemisphere.tsx
// ============================================================================

export interface DottedParticleHemisphereProps {
  metricLabel?: string;
  startFrame?: number;
}

export const DottedParticleHemisphere: React.FC<DottedParticleHemisphereProps> = ({
  metricLabel = "GLOBAL NETWORK PULSE // 99.98%",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 35));
  const countUp = Math.floor(p * 9998);

  const dots = React.useMemo(() => {
    const list = [];
    for (let lat = 0; lat <= 6; lat++) {
      const theta = (lat / 6) * (Math.PI / 2);
      const radius = Math.cos(theta) * 220;
      const y = Math.sin(theta) * 220;
      const count = 16 - lat * 2;
      for (let lon = 0; lon < count; lon++) {
        const phi = (lon / count) * Math.PI * 2 + rel * 0.02;
        const x = Math.cos(phi) * radius;
        const z = Math.sin(phi) * radius;
        list.push({ x, y, z, id: `${lat}-${lon}` });
      }
    }
    return list;
  }, [rel]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B", justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {/* Header Metric */}
      <div style={{ position: "absolute", top: 120, textAlign: "center", zIndex: 10 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#F5B82E", fontSize: 16, letterSpacing: "0.25em", marginBottom: 8 }}>
          {stripBannedDashes(metricLabel)}
        </div>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 72 : 96, color: "#FFFFFF", textShadow: "0 10px 30px rgba(245,184,46,0.25)" }}>
          ${countUp.toLocaleString()}K
        </div>
      </div>

      {/* SVG 3D Dot Hemisphere */}
      <svg width={isVertical ? 800 : 1000} height={600} viewBox="-300 -300 600 600" style={{ overflow: "visible", marginTop: 80 }}>
        <defs>
          <radialGradient id="hemisGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(245,184,46,0.25)" />
            <stop offset="100%" stopColor="rgba(7,8,11,0)" />
          </radialGradient>
        </defs>
        <circle cx="0" cy="0" r="230" fill="url(#hemisGlow)" />

        {dots.map((dot) => {
          const scale = (dot.z + 250) / 450;
          const alpha = Math.max(0.15, scale);
          const isGold = dot.y < -50 && dot.x > 0;
          return (
            <circle
              key={dot.id}
              cx={dot.x}
              cy={dot.y}
              r={Math.max(1.5, scale * 3.5)}
              fill={isGold ? "#F5B82E" : "rgba(255,255,255,0.7)"}
              opacity={alpha}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
