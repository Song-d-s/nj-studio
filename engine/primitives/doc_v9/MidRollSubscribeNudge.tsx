import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MacOSCursor } from "@remotion/mac-cursors";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — MID-ROLL SUBSCRIBE NUDGE (2.5s FROSTED-GLASS PILL)
// Location: .\engine\primitives\doc_v9\MidRollSubscribeNudge.tsx
// ============================================================================

export interface MidRollSubscribeNudgeProps {
  channelHandle?: string;
  prompt?: string;
  accentColor?: string;
  startFrame?: number;
}

export const MidRollSubscribeNudge: React.FC<MidRollSubscribeNudgeProps> = ({
  channelHandle = "@ZeroDayLoreHQ",
  prompt = "SUBSCRIBE",
  accentColor = "#FF3B1D",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  // 75-frame (2.5s @ 30fps) entrance, click at f35, exit
  const enterP = aeSnap(Math.min(1, rel / 14));
  const exitP = rel > 60 ? aeSnap(Math.min(1, (rel - 60) / 14)) : 0;
  const visible = enterP * (1 - exitP);

  const cursorMove = aeSnap(Math.max(0, Math.min(1, (rel - 14) / 20)));
  const isClicked = rel >= 35;
  const clickDip = rel >= 35 && rel <= 41 ? 0.92 : 1.0;
  const ringP = isClicked ? Math.min(1, (rel - 35) / 14) : 0;

  const curX = interpolate(cursorMove, [0, 1], [340, 245]);
  const curY = interpolate(cursorMove, [0, 1], [95, 28]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: isVertical ? 56 : 72,
          bottom: isVertical ? 360 : 68,
          opacity: visible,
          transform: `translateY(${((1 - visible) * 28).toFixed(1)}px) scale(${clickDip})`,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            gap: 18,
            padding: "12px 14px 12px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 19, 28, 0.82)",
            backdropFilter: "blur(20px)",
            border: "1.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow: "0 20px 52px rgba(0, 0, 0, 0.58)",
          }}
        >
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              fontSize: 18,
              color: "#F5F7FA",
              letterSpacing: "-0.01em",
            }}
          >
            {stripBannedDashes(channelHandle)}
          </div>

          <div
            style={{
              position: "relative",
              padding: "9px 20px",
              borderRadius: 999,
              backgroundColor: isClicked ? "#1E2534" : accentColor,
              border: isClicked
                ? "1px solid rgba(255,255,255,0.28)"
                : "1px solid transparent",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 15,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
              boxShadow: isClicked ? "none" : `0 0 24px ${accentColor}66`,
            }}
          >
            {isClicked ? "SUBSCRIBED" : stripBannedDashes(prompt)}

            {isClicked && ringP < 1 && (
              <div
                style={{
                  position: "absolute",
                  inset: -8 * ringP,
                  borderRadius: 999,
                  border: `2px solid ${accentColor}`,
                  opacity: 1 - ringP,
                }}
              />
            )}
          </div>

          {rel >= 12 && rel <= 58 && (
            <div
              style={{
                position: "absolute",
                left: curX,
                top: curY,
                width: 34,
                height: 34,
                zIndex: 10,
              }}
            >
              <MacOSCursor cursor="pointer" style={{ width: 34, height: 34 }} />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
