import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface Title_5StepHandNumbersProps {
  topLabel?: string;
  steps?: string[];
  subheadline?: string;
}

/**
 * Title_5StepHandNumbers — 9:16 (5.0s = 150 frames)
 * Deep crimson backlit silhouette backdrop; 5 rotated diamond badges (1->5)
 * pop sequentially in an arc above fingertips with spring overshoot.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Noir Crimson / Obsidian & Gold
 */
export const Title_5StepHandNumbers: React.FC<Title_5StepHandNumbersProps> = ({
  topLabel = "5-STAGE PRODUCTION ENGINE",
  steps = ["RESEARCH", "STORYBOARD", "ASSETS", "CODE BUILD", "QA MASTER"],
  subheadline = "NON-NEGOTIABLE PROTOCOL",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Y-offsets for the arc (diamond 3 is highest at center)
  const arcY = [28, 64, 96, 64, 28];

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "linear-gradient(to top, #7F1D1D 0%, #450A0A 40%, #0A0405 100%)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "48px 24px",
      }}
    >
      {/* Top Header */}
      <div style={{ textAlign: "center", zIndex: 10 }}>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "clamp(12px, 2.4vw, 20px)",
            letterSpacing: "0.24em",
            color: "#FECACA",
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          {topLabel}
        </div>
        {subheadline && (
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "clamp(11px, 2vw, 16px)",
              color: "#F87171",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginTop: 6,
              fontWeight: 600,
            }}
          >
            {subheadline}
          </div>
        )}
      </div>

      {/* 5 Rotated Diamond Badges in an Arc */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: "clamp(10px, 3.5vw, 28px)",
          width: "100%",
          paddingBottom: 48,
          zIndex: 10,
        }}
      >
        {[1, 2, 3, 4, 5].map((num, i) => {
          const delay = i * 7;
          const popSpring = spring({
            frame: frame - delay,
            fps,
            config: springConfig.snappyOvershoot,
          });
          const scale = interpolate(popSpring, [0, 1], [0, 1]);
          const opacity = interpolate(popSpring, [0, 0.4], [0, 1], {
            extrapolateRight: "clamp",
          });

          const isCenter = num === 3;

          return (
            <div
              key={num}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                marginBottom: arcY[i],
                transform: `scale(${scale})`,
                opacity,
              }}
            >
              {/* Diamond Badge */}
              <div
                style={{
                  width: "clamp(36px, 8vw, 64px)",
                  height: "clamp(36px, 8vw, 64px)",
                  transform: "rotate(45deg)",
                  border: isCenter
                    ? "2px solid #D4AF37"
                    : "1.5px solid rgba(255, 255, 255, 0.85)",
                  backgroundColor: isCenter
                    ? "rgba(212, 175, 55, 0.25)"
                    : "rgba(0, 0, 0, 0.45)",
                  boxShadow: isCenter
                    ? "0 0 24px rgba(212, 175, 55, 0.6)"
                    : "0 0 16px rgba(0,0,0,0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    transform: "rotate(-45deg)",
                    fontFamily: "'Anton', sans-serif",
                    fontSize: "clamp(16px, 3.8vw, 28px)",
                    color: isCenter ? "#FEF08A" : "#FFFFFF",
                  }}
                >
                  {num}
                </span>
              </div>

              {/* Step Label below */}
              <div
                style={{
                  marginTop: 18,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "clamp(9px, 1.8vw, 13px)",
                  fontWeight: 700,
                  color: isCenter ? "#D4AF37" : "#E2E8F0",
                  textAlign: "center",
                  maxWidth: 70,
                  lineHeight: 1.1,
                  letterSpacing: "0.08em",
                }}
              >
                {steps[i] || `STAGE 0${num}`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Background ambient radial glow */}
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(239, 68, 68, 0.35) 0%, transparent 70%)",
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

