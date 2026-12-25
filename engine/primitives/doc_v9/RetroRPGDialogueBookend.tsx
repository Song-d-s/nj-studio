import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — RETRO RPG DIALOGUE BOOKEND (LEVEL 99 BRAIN 16-BIT SNES)
// Location: .\engine\primitives\doc_v9\RetroRPGDialogueBookend.tsx
// ============================================================================

export interface RetroRPGDialogueBookendProps {
  mode?: "intro" | "outro";
  questText?: string;
  xpText?: string;
  showBackdrop?: boolean;
  startFrame?: number;
}

const PIXEL_STARS = Array.from({ length: 36 }, (_, i) => ({
  xPct: ((i * 37 + 11) % 94) + 3,
  yPct: ((i * 53 + 7) % 88) + 6,
  size: i % 4 === 0 ? 6 : 4,
  phase: i * 7,
}));

export const RetroRPGDialogueBookend: React.FC<RetroRPGDialogueBookendProps> = ({
  mode = "intro",
  questText = "NEW QUEST: DECODE THE HIDDEN SYSTEM",
  xpText = "+99 XP   NEXT QUEST",
  showBackdrop = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const displayText = stripBannedDashes(
    mode === "intro" ? questText : xpText
  ).toUpperCase();
  const visibleChars = Math.min(displayText.length, Math.floor(rel * 1.6) + 4);
  const typed = displayText.slice(0, visibleChars);
  const blinkOn = Math.floor(rel / 10) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0E1A",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 56px 360px" : "80px 140px",
        imageRendering: "pixelated",
      }}
    >
      {showBackdrop && (
        <>
          {/* 16-bit Starry Pixel Night Sky */}
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            {PIXEL_STARS.map((s, idx) => {
              const twinkle = Math.floor((rel + s.phase) / 12) % 2 === 0 ? 0.9 : 0.35;
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: `${s.xPct}%`,
                    top: `${s.yPct}%`,
                    width: s.size,
                    height: s.size,
                    backgroundColor: idx % 5 === 0 ? "#FFD43B" : "#7CEEFF",
                    opacity: twinkle,
                  }}
                />
              );
            })}
          </AbsoluteFill>
          {/* Subtle Animated 16-bit Scanlines */}
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              backgroundImage:
                "repeating-linear-gradient(to bottom, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, transparent 2px, transparent 6px)",
              backgroundPositionY: (rel * 2) % 6,
            }}
          />
        </>
      )}

      {/* Classic 16-bit SNES RPG Dialogue Box with Integer Pixel Borders */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: isVertical ? 920 : 1280,
          backgroundColor: "#142152",
          border: "6px solid #FFFFFF",
          boxShadow: "0 0 0 6px #070A14, 0 24px 0 0 rgba(0, 0, 0, 0.55)",
          padding: isVertical ? "44px 40px" : "52px 56px",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div
          style={{
            fontFamily: "'Press Start 2P', 'JetBrains Mono', monospace",
            fontSize: isVertical ? 20 : 22,
            lineHeight: 1.6,
            color: mode === "intro" ? "#FFD43B" : "#00E5FF",
            letterSpacing: "0.06em",
          }}
        >
          {mode === "intro" ? "STAGE 01" : "STAGE CLEAR"}
        </div>

        <div
          style={{
            fontFamily: "'Press Start 2P', 'JetBrains Mono', monospace",
            fontSize: isVertical ? 28 : 34,
            lineHeight: 1.65,
            color: "#FFFFFF",
            minHeight: isVertical ? 140 : 120,
          }}
        >
          {typed}
          <span
            style={{
              display: "inline-block",
              marginLeft: 14,
              color: "#FFD43B",
              opacity: blinkOn ? 1 : 0,
            }}
          >
            ▶
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
