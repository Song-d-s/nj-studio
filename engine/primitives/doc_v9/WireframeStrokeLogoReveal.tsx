import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 2. WireframeStrokeLogoReveal.tsx
// ============================================================================

export interface WireframeStrokeLogoRevealProps {
  title?: string;
  subtitle?: string;
  startFrame?: number;
}

export const WireframeStrokeLogoReveal: React.FC<WireframeStrokeLogoRevealProps> = ({
  title = "APEX REAPER",
  subtitle = "GOLD WIREFRAME PROTOCOL",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 28));

  const strokeDashoffset = 800 * (1 - p);
  const fillOpacity = Math.max(0, (p - 0.5) * 2);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#08090C",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        padding: "0 60px",
      }}
    >
      {/* Background radial glow bloom */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(245,184,46,0.14) 0%, rgba(7,8,11,0) 70%)",
          filter: "blur(60px)",
        }}
      />

      <div style={{ textAlign: "center", zIndex: 2 }}>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: "0.3em",
            color: "#F5B82E",
            marginBottom: 20,
            opacity: p,
            transform: `translateY(${(10 * (1 - p)).toFixed(1)}px)`,
          }}
        >
          {stripBannedDashes(subtitle)}
        </div>

        <svg width={isVertical ? 960 : 1200} height={240} viewBox="0 0 1200 240" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F5B82E" />
              <stop offset="100%" stopColor="#FFD700" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <text
            x="50%"
            y="150"
            textAnchor="middle"
            fill={`rgba(245, 184, 46, ${fillOpacity})`}
            stroke="#F5B82E"
            strokeWidth="3"
            strokeDasharray="800"
            strokeDashoffset={strokeDashoffset}
            filter="url(#glow)"
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 92 : 130,
              letterSpacing: "0.05em",
            }}
          >
            {stripBannedDashes(title)}
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
