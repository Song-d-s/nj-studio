import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";

export interface SeededDustParticlesProps {
  particleCount?: number;
  color?: string;
  maxRadius?: number;
  width?: number;
  height?: number;
}

/**
 * SeededDustParticles — Frame-Deterministic Floating Gold Dust & Embers
 * Seeded pseudo-random coordinates with slow Perlin-like harmonic drift.
 * Completely deterministic between renders with zero frame-to-frame flicker.
 */
export const SeededDustParticles: React.FC<SeededDustParticlesProps> = ({
  particleCount = 45,
  color = "#D4AF37",
  maxRadius = 3.5,
  width = 1080,
  height = 1920,
}) => {
  const frame = useCurrentFrame();

  // Pre-seed pseudo-random particles
  const seeds = useMemo(() => {
    return Array.from({ length: particleCount }).map((_, i) => {
      // Linear congruential generator parameters
      const seed1 = (i * 9301 + 49297) % 233280;
      const seed2 = (seed1 * 9301 + 49297) % 233280;
      const seed3 = (seed2 * 9301 + 49297) % 233280;
      const seed4 = (seed3 * 9301 + 49297) % 233280;

      return {
        baseX: (seed1 / 233280) * width,
        baseY: (seed2 / 233280) * height,
        radius: 1.0 + (seed3 / 233280) * (maxRadius - 1.0),
        speed: 0.4 + (seed4 / 233280) * 0.8,
        driftPhase: (seed1 % 360) * (Math.PI / 180),
        flickerFreq: 0.05 + ((seed2 % 100) / 100) * 0.08,
      };
    });
  }, [particleCount, maxRadius, width, height]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 20,
        overflow: "hidden",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: "visible" }}
      >
        <defs>
          <radialGradient id="particle-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="60%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>

        {seeds.map((p, idx) => {
          // Continuous floating rise & lateral sine drift
          const y = ((p.baseY - frame * p.speed) % height + height) % height;
          const x = (p.baseX + Math.sin(frame * 0.03 + p.driftPhase) * 24 + width) % width;
          const opacity = 0.35 + 0.5 * Math.sin(frame * p.flickerFreq + p.driftPhase);

          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={p.radius * 2}
              fill="url(#particle-glow)"
              opacity={Math.max(0.1, Math.min(0.9, opacity))}
            />
          );
        })}
      </svg>
    </div>
  );
};

