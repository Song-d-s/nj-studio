import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — AURORA BEZIER FLOW (SWEEPING S-CURVE + GLASS HEXAGONS)
// Location: .\engine\primitives\doc_v9\AuroraBezierFlow.tsx
// ============================================================================

export interface AuroraFlowNode {
  readonly label: string;
  readonly sublabel: string;
  readonly accentColor?: string;
}

export interface AuroraBezierFlowProps {
  title: string;
  nodes: AuroraFlowNode[];
  startFrame?: number;
}

export const AuroraBezierFlow: React.FC<AuroraBezierFlowProps> = ({
  title,
  nodes,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const rel = Math.max(0, frame - startFrame);
  const p = aeSnap(Math.min(1, rel / 32));
  const packet1 = (rel % 42) / 42;
  const packet2 = ((rel + 14) % 42) / 42;
  const packet3 = ((rel + 28) % 42) / 42;

  // Sweeping S-curve Bezier wave across 5 oscillating nodes
  const svgW = isVertical ? 860 : 1640;
  const svgH = isVertical ? 1120 : 620;

  const curvePath = isVertical
    ? "M 240 120 C 660 220, 660 320, 430 370 C 180 430, 180 560, 430 620 C 680 680, 680 800, 430 860 C 200 910, 200 980, 620 1010"
    : "M 140 175 C 330 175, 340 445, 505 445 C 670 445, 655 215, 820 215 C 985 215, 970 445, 1135 445 C 1300 445, 1310 175, 1500 175";

  const nodePositions = isVertical
    ? [
        { x: 240, y: 120, labelSide: "right" as const },
        { x: 540, y: 345, labelSide: "left" as const },
        { x: 260, y: 585, labelSide: "right" as const },
        { x: 560, y: 820, labelSide: "left" as const },
        { x: 430, y: 1000, labelSide: "top" as const },
      ]
    : [
        { x: 140, y: 175, labelSide: "bottom" as const },
        { x: 505, y: 445, labelSide: "top" as const },
        { x: 820, y: 215, labelSide: "bottom" as const },
        { x: 1135, y: 445, labelSide: "top" as const },
        { x: 1500, y: 175, labelSide: "bottom" as const },
      ];

  const evolved = evolvePath(p, curvePath);
  const pathLen = getLength(curvePath);
  const pt1 = getPointAtLength(curvePath, Math.max(0, Math.min(pathLen, pathLen * packet1)));
  const pt2 = getPointAtLength(curvePath, Math.max(0, Math.min(pathLen, pathLen * packet2)));
  const pt3 = getPointAtLength(curvePath, Math.max(0, Math.min(pathLen, pathLen * packet3)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#070910", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "56px 40px" : "44px 80px",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isVertical ? 28 : 18,
          }}
        >
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 44 : 52,
              color: "#F5F7FA",
              letterSpacing: "-0.02em",
              textAlign: "center",
              textShadow: "0 8px 32px rgba(0, 0, 0, 0.7)",
            }}
          >
            {stripBannedDashes(title)}
          </div>

          <div style={{ position: "relative", width: svgW, height: svgH }}>
            <svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${svgW} ${svgH}`}
              style={{ position: "absolute", inset: 0, overflow: "visible" }}
            >
              <defs>
                <linearGradient id="nj-v9-aurora-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF3B1D" />
                  <stop offset="50%" stopColor="#F5B82E" />
                  <stop offset="100%" stopColor="#00E5FF" />
                </linearGradient>
                <filter id="nj-v9-packet-glow" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path
                d={curvePath}
                fill="none"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="7"
              />
              <path
                d={curvePath}
                fill="none"
                stroke="url(#nj-v9-aurora-grad)"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.24"
                strokeDasharray={evolved.strokeDasharray}
                strokeDashoffset={evolved.strokeDashoffset}
              />
              <path
                d={curvePath}
                fill="none"
                stroke="url(#nj-v9-aurora-grad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={evolved.strokeDasharray}
                strokeDashoffset={evolved.strokeDashoffset}
              />

              {[
                { pt: pt1, color: "#00E5FF", r: 10 },
                { pt: pt2, color: "#FF3B1D", r: 9 },
                { pt: pt3, color: "#F5B82E", r: 8 },
              ].map((pkt, i) =>
                pkt.pt ? (
                  <g key={i} filter="url(#nj-v9-packet-glow)">
                    <circle cx={pkt.pt.x} cy={pkt.pt.y} r={pkt.r + 10} fill={pkt.color} opacity="0.28" />
                    <circle cx={pkt.pt.x} cy={pkt.pt.y} r={pkt.r} fill="#FFFFFF" stroke={pkt.color} strokeWidth="4" />
                  </g>
                ) : null
              )}
            </svg>

            {nodes.map((node, idx) => {
              const pos = nodePositions[idx] ?? nodePositions[nodePositions.length - 1];
              const accent = node.accentColor ?? (idx < 2 ? "#FF3B1D" : "#00E5FF");
              const nodeReveal = aeSnap(Math.max(0, Math.min(1, (rel - idx * 4) / 14)));
              const hexW = isVertical ? 140 : 156;
              const hexH = isVertical ? 124 : 138;

              const labelBlockStyle: React.CSSProperties =
                pos.labelSide === "top"
                  ? { bottom: hexH / 2 + 22, left: "50%", transform: "translateX(-50%)", textAlign: "center" }
                  : pos.labelSide === "bottom"
                  ? { top: hexH / 2 + 22, left: "50%", transform: "translateX(-50%)", textAlign: "center" }
                  : pos.labelSide === "left"
                  ? { right: hexW / 2 + 24, top: "50%", transform: "translateY(-50%)", textAlign: "right" }
                  : { left: hexW / 2 + 24, top: "50%", transform: "translateY(-50%)", textAlign: "left" };

              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: pos.x,
                    top: pos.y,
                    transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * nodeReveal})`,
                    opacity: nodeReveal,
                  }}
                >
                  {/* Glowing Glass Hexagon */}
                  <div
                    style={{
                      width: hexW,
                      height: hexH,
                      clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                      background: `radial-gradient(circle at 35% 28%, rgba(255,255,255,0.18), rgba(14, 18, 28, 0.88) 72%)`,
                      backdropFilter: "blur(18px)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      boxShadow: `0 0 42px ${accent}55`,
                      border: `2px solid ${accent}`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 800,
                        fontSize: 28,
                        color: "#FFFFFF",
                        textShadow: `0 0 18px ${accent}`,
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                  </div>

                  {/* Crisp Title & 18px+ Subtitle Positioned Cleanly Outside the Hex */}
                  <div
                    style={{
                      position: "absolute",
                      width: 260,
                      pointerEvents: "none",
                      ...labelBlockStyle,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 900,
                        fontSize: 24,
                        lineHeight: 1.15,
                        color: "#FFFFFF",
                        letterSpacing: "0.02em",
                        textShadow: "0 4px 16px rgba(0, 0, 0, 0.85)",
                      }}
                    >
                      {stripBannedDashes(node.label)}
                    </div>
                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 18,
                        fontWeight: 700,
                        color: accent,
                        marginTop: 6,
                        lineHeight: 1.25,
                        textShadow: "0 2px 12px rgba(0, 0, 0, 0.85)",
                      }}
                    >
                      {stripBannedDashes(node.sublabel)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
