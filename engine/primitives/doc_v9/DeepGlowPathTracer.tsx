import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getLength } from "@remotion/paths";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #71 DEEP GLOW PATH TRACER (LOOPING NEON HIGHLIGHTER)
// Location: .\engine\primitives\doc_v9\DeepGlowPathTracer.tsx
// ============================================================================

export interface DeepGlowPathTracerProps {
  metric?: string;
  label?: string;
  startFrame?: number;
}

const BOX_PATH = "M 64 24 L 656 24 A 24 24 0 0 1 680 48 L 680 292 A 24 24 0 0 1 656 316 L 64 316 A 24 24 0 0 1 40 292 L 40 48 A 24 24 0 0 1 64 24 Z";

export const DeepGlowPathTracer: React.FC<DeepGlowPathTracerProps> = ({
  metric = "$29,898,236",
  label = "SOLE SOURCE OBLIGATION",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 20));

  const pathLen = getLength(BOX_PATH);
  const segLen = pathLen * 0.34;
  const loopOffset = ((rel % 45) / 45) * pathLen;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A10", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.82 }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(255,59,29,0.12) 0%, rgba(6,8,14,0.78) 85%)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: isVertical ? 680 : 720,
            height: 340,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(12, 16, 24, 0.88)",
            borderRadius: 24,
            transform: `scale(${0.92 + p * 0.08})`,
          }}
        >
          <svg
            viewBox="0 0 720 340"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
          >
            <defs>
              <filter id="njDeepGlowOuter" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="14" result="b1" />
                <feGaussianBlur stdDeviation="4" result="b2" />
                <feMerge>
                  <feMergeNode in="b1" />
                  <feMergeNode in="b2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path d={BOX_PATH} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
            <path
              d={BOX_PATH}
              fill="none"
              stroke="#FF3B1D"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={`${segLen.toFixed(1)} ${(pathLen - segLen).toFixed(1)}`}
              strokeDashoffset={-loopOffset}
              filter="url(#njDeepGlowOuter)"
            />
            <path
              d={BOX_PATH}
              fill="none"
              stroke="#FFE0D6"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={`${segLen.toFixed(1)} ${(pathLen - segLen).toFixed(1)}`}
              strokeDashoffset={-loopOffset}
            />
          </svg>

          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.16em",
              color: "#FF846E",
              marginBottom: 14,
            }}
          >
            {stripBannedDashes(label)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isVertical ? 64 : 84,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.03em",
            }}
          >
            {stripBannedDashes(metric)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
