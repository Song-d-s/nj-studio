import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — EXTRUDED LEDGER CHART 3D (@remotion/three)
// Location: .\engine\primitives\doc_v9\ExtrudedLedgerChart3D.tsx
// ============================================================================

export interface LedgerBarItem {
  readonly label: string;
  readonly valueLabel: string;
  readonly ratio: number; // 0.1 to 1.0
}

export interface ExtrudedLedgerChart3DProps {
  title?: string;
  bars?: LedgerBarItem[];
  startFrame?: number;
}

const DEFAULT_BARS: LedgerBarItem[] = [
  { label: "INITIAL AWARD", valueLabel: "$29.9M", ratio: 0.5 },
  { label: "FOLLOW ON CEILING", valueLabel: "$59.8M", ratio: 1.0 },
];

const CAM_Y = 3.4;
const CAM_Z = 8.8;
const CAM_FOV = 38;
const FLOOR_Y = -1.75;
const MAX_BAR_H = 2.65;

function projectWorldToScreen(
  x: number,
  y: number,
  width: number,
  height: number
): { sx: number; sy: number } {
  const d = Math.hypot(CAM_Y, CAM_Z);
  const vy = (y * CAM_Z) / d;
  const vzDepth = d - (y * CAM_Y) / d;
  const tanHalf = Math.tan((CAM_FOV * Math.PI) / 360);
  const aspect = width / Math.max(1, height);
  const ndcX = x / (vzDepth * tanHalf * aspect);
  const ndcY = vy / (vzDepth * tanHalf);
  return {
    sx: (ndcX * 0.5 + 0.5) * width,
    sy: (0.5 - ndcY * 0.5) * height,
  };
}

export const ExtrudedLedgerChart3D: React.FC<ExtrudedLedgerChart3DProps> = ({
  title = "CONTRACT CEILING ESCALATION",
  bars = DEFAULT_BARS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const rel = Math.max(0, frame - startFrame);
  const rise = aeSnap(Math.min(1, rel / 30));
  const labelAlpha = aeSnap(Math.max(0, Math.min(1, (rel - 12) / 16)));
  const spacing = isVertical ? 2.1 : 2.8;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A0F", overflow: "hidden" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, CAM_Y, CAM_Z], fov: CAM_FOV }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.42} />
        <spotLight
          position={[2.5, 8.8, 5.8]}
          angle={0.48}
          penumbra={0.65}
          intensity={95}
          color="#FFF2E2"
        />
        <directionalLight position={[-4, 5, 3]} intensity={1.3} color="#FF5A2A" />

        {/* Architectural Grid Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]}>
          <planeGeometry args={[26, 26]} />
          <meshStandardMaterial color="#0A0D14" roughness={0.85} metalness={0.2} />
        </mesh>
        <gridHelper args={[20, 24, "#243044", "#151B26"]} position={[0, FLOOR_Y + 0.01, 0]} />

        {/* Extruded 3D Matte-Charcoal Bars + Glowing Vermilion Top Caps */}
        {bars.map((bar, idx) => {
          const xPos = (idx - (bars.length - 1) / 2) * spacing;
          const barH = Math.max(0.14, bar.ratio * MAX_BAR_H * rise);
          const centerY = FLOOR_Y + barH / 2;
          const capY = FLOOR_Y + barH + 0.05;

          return (
            <group key={idx} position={[xPos, 0, 0]}>
              <mesh position={[0, centerY, 0]}>
                <boxGeometry args={[1.15, barH, 1.15]} />
                <meshStandardMaterial color="#1A1E28" roughness={0.62} metalness={0.35} />
              </mesh>
              <mesh position={[0, capY, 0]}>
                <boxGeometry args={[1.18, 0.12, 1.18]} />
                <meshStandardMaterial
                  color="#FF3B1D"
                  emissive="#FF4E26"
                  emissiveIntensity={1.8}
                  roughness={0.25}
                />
              </mesh>
            </group>
          );
        })}
      </ThreeCanvas>

      {/* Top Headline + Dashed Height Guides + Floating Value Labels 36px Above Top Cap */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: isVertical ? "7%" : "5.5%",
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: isVertical ? 38 : 48,
            color: "#F5F7FA",
            letterSpacing: "-0.02em",
          }}
        >
          {stripBannedDashes(title)}
        </div>

        {/* Horizontal dashed reference guides aligned to bar heights */}
        {bars.map((bar, i) => {
          const capTopY = FLOOR_Y + bar.ratio * MAX_BAR_H + 0.11;
          const { sy } = projectWorldToScreen(0, capTopY, width, height);
          return (
            <div
              key={`guide-${i}`}
              style={{
                position: "absolute",
                top: sy,
                left: isVertical ? "10%" : "22%",
                right: isVertical ? "10%" : "22%",
                borderTop: "1.5px dashed rgba(255, 255, 255, 0.16)",
                opacity: labelAlpha,
              }}
            />
          );
        })}

        {/* Floating Value Badges 36px cleanly above each bar's top cap */}
        {bars.map((bar, idx) => {
          const xPos = (idx - (bars.length - 1) / 2) * spacing;
          const barH = Math.max(0.14, bar.ratio * MAX_BAR_H * rise);
          const capTopY = FLOOR_Y + barH + 0.11;
          const { sx, sy } = projectWorldToScreen(xPos, capTopY, width, height);
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: sx,
                top: sy - 36,
                transform: "translate(-50%, -100%)",
                opacity: labelAlpha,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: isVertical ? 40 : 48,
                  color: "#FFFFFF",
                  textShadow: "0 0 24px rgba(255, 59, 29, 0.65)",
                }}
              >
                {stripBannedDashes(bar.valueLabel)}
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  fontSize: 16,
                  letterSpacing: "0.1em",
                  color: "#FF7B63",
                  marginTop: 4,
                }}
              >
                {stripBannedDashes(bar.label)}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
