import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { glow } from "@remotion/effects/glow";
import { aeSnap } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — LASER WIREFRAME REVEAL (DUAL-PLATE + 3D ISOMETRIC CAD)
// Location: .\engine\primitives\doc_v9\LaserWireframeReveal.tsx
// ============================================================================

export const LASER_GLOW_EFFECTS = [glow({ radius: 18, intensity: 0.75 })];

export interface LaserWireframeRevealProps {
  beforeSrc?: string;
  afterSrc?: string;
  realisticLayer?: React.ReactNode;
  wireframeLayer?: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  laserColor?: string;
}

const DefaultRealisticServerStage: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(circle at 50% 42%, #1C2536 0%, #090C12 78%)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <div
      style={{
        width: 560,
        height: 400,
        borderRadius: 20,
        background: "linear-gradient(145deg, rgba(42,54,76,0.92), rgba(14,19,28,0.98))",
        border: "1.5px solid rgba(255,255,255,0.16)",
        boxShadow: "0 36px 80px rgba(0,0,0,0.72)",
        transform: "perspective(1100px) rotateX(18deg) rotateY(-20deg)",
        padding: 32,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {[0, 1, 2, 3].map((blade) => (
        <div
          key={blade}
          style={{
            height: 62,
            borderRadius: 10,
            background: "linear-gradient(90deg, #1A2230 0%, #263144 100%)",
            border: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 22px",
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#00E5FF" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#F5B82E" }} />
          </div>
          <div
            style={{
              width: 240,
              height: 10,
              borderRadius: 4,
              backgroundColor: "rgba(255,255,255,0.12)",
            }}
          />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

const DefaultIsometricWireframeStage: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(circle at 50% 42%, #072233 0%, #030A12 82%)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, opacity: 0.35 }}
    >
      {Array.from({ length: 24 }, (_, i) => (
        <line
          key={`v-${i}`}
          x1={i * 80}
          y1={0}
          x2={i * 80}
          y2={1080}
          stroke="#00E5FF"
          strokeWidth="1"
          strokeOpacity="0.28"
        />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <line
          key={`h-${i}`}
          x1={0}
          y1={i * 80}
          x2={1920}
          y2={i * 80}
          stroke="#00E5FF"
          strokeWidth="1"
          strokeOpacity="0.28"
        />
      ))}
    </svg>

    {/* Multi-layer 3D Isometric Server / Lens Schematic */}
    <div
      style={{
        position: "relative",
        width: 580,
        height: 420,
        transform: "perspective(1100px) rotateX(18deg) rotateY(-20deg)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Wireframe Back Plane */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: "2px solid rgba(0, 229, 255, 0.45)",
          borderRadius: 20,
          backgroundColor: "rgba(0, 229, 255, 0.04)",
          transform: "translateZ(-48px)",
        }}
      />
      {/* Main CAD Isometric Rack */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 20,
          border: "2.5px solid #00E5FF",
          backgroundColor: "rgba(0, 28, 46, 0.55)",
          boxShadow: "0 0 42px rgba(0, 229, 255, 0.25)",
          padding: 32,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {[0, 1, 2, 3].map((blade) => (
          <div
            key={blade}
            style={{
              height: 62,
              borderRadius: 10,
              border: "1.5px dashed rgba(0, 229, 255, 0.72)",
              backgroundColor: "rgba(0, 229, 255, 0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 22px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 18,
              fontWeight: 700,
              color: "#7CEEFF",
            }}
          >
            <span>NODE 0{blade + 1}</span>
            <span>TELEMETRY LOCK</span>
          </div>
        ))}
      </div>
      {/* Floating Optical Lens Ring */}
      <div
        style={{
          position: "absolute",
          right: -64,
          top: "50%",
          width: 170,
          height: 170,
          borderRadius: "50%",
          border: "2.5px solid #FF3B1D",
          boxShadow: "0 0 28px rgba(255, 59, 29, 0.45)",
          transform: "translateY(-50%) translateZ(56px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            border: "1.5px dashed #00E5FF",
          }}
        />
      </div>
    </div>
  </AbsoluteFill>
);

export const LaserWireframeReveal: React.FC<LaserWireframeRevealProps> = ({
  beforeSrc,
  afterSrc,
  realisticLayer,
  wireframeLayer,
  startFrame = 0,
  durationFrames = 45,
  laserColor = "#FF3B1D",
}) => {
  const frame = useCurrentFrame();
  const p = aeSnap(Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationFrames))));
  const sweepPct = p * 100;

  const baseContent = beforeSrc ? (
    <Img src={beforeSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  ) : (
    realisticLayer ?? <DefaultRealisticServerStage />
  );

  const revealedContent = afterSrc ? (
    <Img src={afterSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  ) : (
    wireframeLayer ?? <DefaultIsometricWireframeStage />
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#080A0F" }}>
      <AbsoluteFill>{baseContent}</AbsoluteFill>

      <AbsoluteFill
        style={{
          clipPath: `inset(0 ${(100 - sweepPct).toFixed(2)}% 0 0)`,
        }}
      >
        {revealedContent}
      </AbsoluteFill>

      {p > 0.01 && p < 0.99 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sweepPct.toFixed(2)}%`,
            width: 6,
            marginLeft: -3,
            backgroundColor: "#FFFFFF",
            boxShadow: `0 0 24px 6px ${laserColor}, 0 0 70px 16px ${laserColor}`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 140,
              height: 4,
              transform: "translate(-50%, -50%)",
              background: `linear-gradient(90deg, transparent 0%, #FFFFFF 50%, transparent 100%)`,
              boxShadow: `0 0 20px ${laserColor}`,
              mixBlendMode: "screen",
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
