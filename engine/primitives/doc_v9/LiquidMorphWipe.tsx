import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";

// ============================================================================
// NJ STUDIO OS v9.6 — #43 LIQUID MORPH WIPE (POLARITY FLIP TRANSITION)
// Location: .\engine\primitives\doc_v9\LiquidMorphWipe.tsx
// ============================================================================

export interface LiquidMorphWipeProps {
  outgoing?: React.ReactNode;
  incoming?: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
}

export const LiquidMorphWipe: React.FC<LiquidMorphWipeProps> = ({
  outgoing,
  incoming,
  startFrame = 0,
  durationFrames = 22,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / Math.max(1, durationFrames)));

  const maxR = Math.hypot(width, height) * 0.65;
  const r = maxR * p;

  const defaultOut = (
    <AbsoluteFill style={{ backgroundColor: "#080A10", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 72, color: "#F5F7FA" }}>
        DARK STATE
      </div>
    </AbsoluteFill>
  );

  const defaultIn = (
    <AbsoluteFill style={{ backgroundColor: "#F5F2EB", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: 72, color: "#181715" }}>
        EDITORIAL LIGHT
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill>{outgoing ?? defaultOut}</AbsoluteFill>

      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id="nj-v96-liquid-goo">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={48 * (1 - p)} />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill
        style={{
          clipPath: `circle(${r.toFixed(1)}px at 50% 50%)`,
          filter: p > 0.05 && p < 0.95 ? "url(#nj-v96-liquid-goo)" : undefined,
        }}
      >
        {incoming ?? defaultIn}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
