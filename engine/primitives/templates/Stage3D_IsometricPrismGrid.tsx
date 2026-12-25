import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Stage3D_IsometricPrismGridProps {
  callouts?: { id: string; label: string }[];
  prismColorStart?: string;
  prismColorEnd?: string;
}

/**
 * Stage3D_IsometricPrismGrid — 16:9 / 9:16 (5.0s = 150 frames)
 * Rotating 3D glowing prism over dark isometric/honeycomb grid divided by diagonal
 * dashed yellow quadrant lines revealing 01 -> 04 callouts sequentially.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Cyber HUD & Radar / Apple Liquid Glass
 */
export const Stage3D_IsometricPrismGrid: React.FC<Stage3D_IsometricPrismGridProps> = ({
  callouts = [
    { id: "01", label: "VERIFIED HOOK" },
    { id: "02", label: "EVIDENCE PROOF" },
    { id: "03", label: "MECHANISM TWIST" },
    { id: "04", label: "CALL TO ACTION" },
  ],
  prismColorStart = "#A855F7",
  prismColorEnd = "#4338CA",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Prism 3D rotation
  const spinZ = (frame * 1.8) % 360;

  // Staggered reveal of 4 quadrant callouts
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#060609",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1000,
      }}
    >
      {/* Dashed Quadrant Divider Lines (45deg rotated) */}
      <div
        style={{
          position: "absolute",
          width: "70%",
          height: "70%",
          border: "1.5px dashed rgba(250, 204, 21, 0.45)",
          transform: "rotate(45deg)",
          pointerEvents: "none",
        }}
      />

      {/* Center Rotating 3D Prism */}
      <div
        style={{
          position: "relative",
          width: 90,
          height: 90,
          borderRadius: 16,
          background: `linear-gradient(135deg, ${prismColorStart}, ${prismColorEnd})`,
          transform: `rotateX(38deg) rotateZ(${spinZ}deg)`,
          transformStyle: "preserve-3d",
          boxShadow: `0 0 50px rgba(168, 85, 247, 0.8), 0 20px 40px rgba(0,0,0,0.7)`,
          zIndex: 10,
        }}
      />

      {/* 4 Quadrant Callouts */}
      {/* 01: Top Center */}
      {(() => {
        const spr = spring({ frame: frame - 10, fps, config: springConfig.snappyOvershoot });
        const opacity = interpolate(spr, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
        const scale = interpolate(spr, [0, 1], [0.8, 1]);
        return (
          <div
            style={{
              position: "absolute",
              top: "12%",
              textAlign: "center",
              transform: `scale(${scale})`,
              opacity,
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#FACC15", fontWeight: 800, fontSize: 13 }}>
              {callouts[0]?.id} •{" "}
            </span>
            <span style={{ fontFamily: "'Inter', sans-serif", color: "#FFFFFF", fontWeight: 700, fontSize: 14 }}>
              {callouts[0]?.label}
            </span>
          </div>
        );
      })()}

      {/* 02: Right Center */}
      {(() => {
        const spr = spring({ frame: frame - 25, fps, config: springConfig.snappyOvershoot });
        const opacity = interpolate(spr, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
        const scale = interpolate(spr, [0, 1], [0.8, 1]);
        return (
          <div
            style={{
              position: "absolute",
              right: "8%",
              textAlign: "right",
              transform: `scale(${scale})`,
              opacity,
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#FACC15", fontWeight: 800, fontSize: 13 }}>
              {callouts[1]?.id} •{" "}
            </span>
            <span style={{ fontFamily: "'Inter', sans-serif", color: "#FFFFFF", fontWeight: 700, fontSize: 14 }}>
              {callouts[1]?.label}
            </span>
          </div>
        );
      })()}

      {/* 03: Bottom Center */}
      {(() => {
        const spr = spring({ frame: frame - 40, fps, config: springConfig.snappyOvershoot });
        const opacity = interpolate(spr, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
        const scale = interpolate(spr, [0, 1], [0.8, 1]);
        return (
          <div
            style={{
              position: "absolute",
              bottom: "12%",
              textAlign: "center",
              transform: `scale(${scale})`,
              opacity,
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#FACC15", fontWeight: 800, fontSize: 13 }}>
              {callouts[2]?.id} •{" "}
            </span>
            <span style={{ fontFamily: "'Inter', sans-serif", color: "#FFFFFF", fontWeight: 700, fontSize: 14 }}>
              {callouts[2]?.label}
            </span>
          </div>
        );
      })()}

      {/* 04: Left Center */}
      {(() => {
        const spr = spring({ frame: frame - 55, fps, config: springConfig.snappyOvershoot });
        const opacity = interpolate(spr, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
        const scale = interpolate(spr, [0, 1], [0.8, 1]);
        return (
          <div
            style={{
              position: "absolute",
              left: "8%",
              textAlign: "left",
              transform: `scale(${scale})`,
              opacity,
            }}
          >
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#FACC15", fontWeight: 800, fontSize: 13 }}>
              {callouts[3]?.id} •{" "}
            </span>
            <span style={{ fontFamily: "'Inter', sans-serif", color: "#FFFFFF", fontWeight: 700, fontSize: 14 }}>
              {callouts[3]?.label}
            </span>
          </div>
        );
      })()}
    </div>
  );
};

