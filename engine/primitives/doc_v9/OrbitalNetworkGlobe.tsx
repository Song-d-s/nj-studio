import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #28 ORBITAL NETWORK GLOBE
// Location: .\engine\primitives\doc_v9\OrbitalNetworkGlobe.tsx
// ============================================================================

export interface OrbitalNetworkGlobeProps {
  hubLeft?: string;
  hubRight?: string;
  startFrame?: number;
}

export const OrbitalNetworkGlobe: React.FC<OrbitalNetworkGlobeProps> = ({
  hubLeft = "WASHINGTON D.C.   38.9N",
  hubRight = "DENVER HUB   39.7N",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 24));
  const zoom = interpolate(rel, [0, Math.max(1, durationInFrames)], [1.02, 1.09], {
    extrapolateRight: "clamp",
  });
  const pulse = 0.5 + 0.5 * Math.sin(rel * 0.25);

  const arcs = [
    "M 340 520 Q 960 180 1560 480",
    "M 460 660 Q 980 300 1440 620",
    "M 620 420 Q 960 220 1340 440",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070C", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("cyber_globe_orbital_dark_plate")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom.toFixed(4)})`,
          opacity: 0.9,
        }}
      />

      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        {arcs.map((d, idx) => {
          const ev = evolvePath(Math.max(0, Math.min(1, p - idx * 0.08)), d);
          return (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="#FF3B1D"
              strokeWidth={idx === 0 ? 5 : 3.5}
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
              style={{ filter: "drop-shadow(0 0 12px #FF3B1D)" }}
            />
          );
        })}

        {[
          { cx: 340, cy: 520 },
          { cx: 1560, cy: 480 },
          { cx: 960, cy: 310 },
        ].map((hub, i) => (
          <g key={i}>
            <circle
              cx={hub.cx}
              cy={hub.cy}
              r={18 + pulse * 10}
              fill="none"
              stroke="#FF3B1D"
              strokeWidth="2"
              opacity={0.7 - pulse * 0.4}
            />
            <circle cx={hub.cx} cy={hub.cy} r="7" fill="#FFFFFF" stroke="#FF3B1D" strokeWidth="3" />
          </g>
        ))}
      </svg>

      {/* 2 Dark Glass Telemetry Tags */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          justifyContent: "space-between",
          padding: isVertical ? "240px 56px 380px" : "90px 100px",
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            padding: "12px 22px",
            borderRadius: 10,
            backgroundColor: "rgba(10, 14, 22, 0.84)",
            backdropFilter: "blur(14px)",
            border: "1.5px solid rgba(255, 59, 29, 0.6)",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: 18,
            color: "#F5F7FA",
          }}
        >
          {stripBannedDashes(hubLeft)}
        </div>
        <div
          style={{
            alignSelf: "flex-end",
            padding: "12px 22px",
            borderRadius: 10,
            backgroundColor: "rgba(10, 14, 22, 0.84)",
            backdropFilter: "blur(14px)",
            border: "1.5px solid rgba(0, 229, 255, 0.6)",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: 18,
            color: "#F5F7FA",
          }}
        >
          {stripBannedDashes(hubRight)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
