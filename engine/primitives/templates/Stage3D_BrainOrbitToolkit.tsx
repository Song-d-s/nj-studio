import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface Stage3D_BrainOrbitToolkitProps {
  centerLabel?: string;
  toolBadges?: { label: string; bg: string; text: string }[];
  orbitRadius?: number;
}

/**
 * Stage3D_BrainOrbitToolkit — 9:16 (5.0s = 150 frames)
 * Stylized 3D glowing brain / neural emblem pulsing center-stage while 5 square tool icons
 * orbit along a dashed ring and snap into place.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Apple Liquid Glass / Swiss Brutalist Light Paper
 */
export const Stage3D_BrainOrbitToolkit: React.FC<Stage3D_BrainOrbitToolkitProps> = ({
  centerLabel = "🧠",
  toolBadges = [
    { label: "AE", bg: "#9333EA", text: "#FFFFFF" },
    { label: "3D", bg: "#F59E0B", text: "#000000" },
    { label: "UI", bg: "#10B981", text: "#FFFFFF" },
    { label: "FX", bg: "#E11D48", text: "#FFFFFF" },
    { label: "VO", bg: "#3B82F6", text: "#FFFFFF" },
  ],
  orbitRadius = 140,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Orbit angle (smooth rotation)
  const angleSpeed = (frame / fps) * 0.8;

  // Center pulse
  const pulse = 1 + Math.sin(frame * 0.08) * 0.06;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#F8FAFC",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Dashed Orbit Ring */}
      <div
        style={{
          position: "absolute",
          width: orbitRadius * 2,
          height: orbitRadius * 2,
          borderRadius: "50%",
          border: "2px dashed rgba(59, 130, 246, 0.45)",
          pointerEvents: "none",
        }}
      />

      {/* Pulsing Center Emblem */}
      <div
        style={{
          width: 90,
          height: 90,
          borderRadius: "50%",
          backgroundColor: "#2563EB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 38,
          boxShadow: `0 0 ${40 * pulse}px rgba(37, 99, 235, 0.55)`,
          transform: `scale(${pulse})`,
          zIndex: 10,
        }}
      >
        {centerLabel}
      </div>

      {/* Orbiting Tool Badges */}
      {toolBadges.map((badge, idx) => {
        const itemAngle = angleSpeed + (idx * 2 * Math.PI) / toolBadges.length;
        const x = Math.cos(itemAngle) * orbitRadius;
        const y = Math.sin(itemAngle) * orbitRadius;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              width: 44,
              height: 44,
              borderRadius: 10,
              backgroundColor: badge.bg,
              color: badge.text,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(${x}px, ${y}px)`,
              boxShadow: "0 6px 18px rgba(0, 0, 0, 0.18)",
              zIndex: 15,
            }}
          >
            {badge.label}
          </div>
        );
      })}

      {/* Bottom Stage Tag */}
      <div
        style={{
          position: "absolute",
          bottom: "12%",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "clamp(11px, 2vw, 15px)",
          fontWeight: 700,
          color: "#64748B",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
        }}
      >
        MODULAR TOOLCHAIN ORBIT
      </div>
    </div>
  );
};

