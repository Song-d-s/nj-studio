import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #31 PHONE CHAT BUBBLE THREAD
// Location: .\engine\primitives\doc_v9\PhoneChatBubbleThread.tsx
// ============================================================================

export interface ChatBubbleItem {
  sender: "left" | "right";
  text: string;
}

export interface PhoneChatBubbleThreadProps {
  header?: string;
  messages?: ChatBubbleItem[];
  startFrame?: number;
}

const DEFAULT_MSGS: ChatBubbleItem[] = [
  { sender: "left", text: "Did we open the contract for competing bids?" },
  { sender: "right", text: "No. Sole source modification signed April 11." },
  { sender: "left", text: "$29.9M locked through September." },
];

export const PhoneChatBubbleThread: React.FC<PhoneChatBubbleThreadProps> = ({
  header = "INTERNAL THREAD",
  messages = DEFAULT_MSGS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 52px 360px" : "70px 140px",
      }}
    >
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.68 }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: isVertical ? 880 : 940,
          padding: "36px 40px",
          borderRadius: 26,
          backgroundColor: "rgba(15, 19, 28, 0.86)",
          backdropFilter: "blur(22px)",
          border: "1.5px solid rgba(255,255,255,0.2)",
          boxShadow: "0 34px 90px rgba(0,0,0,0.72)",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: 16,
            letterSpacing: "0.18em",
            color: "#8F9BB0",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            paddingBottom: 14,
          }}
        >
          {stripBannedDashes(header)}
        </div>

        {/* Typing indicator before final bubble */}
        {rel < 8 && (
          <div style={{ display: "flex", gap: 8, padding: "12px 18px", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 16, alignSelf: "flex-start" }}>
            {[0, 1, 2].map((d) => (
              <div key={d} style={{ width: 9, height: 9, borderRadius: "50%", backgroundColor: "#AAB4C8", opacity: 0.4 + 0.6 * Math.abs(Math.sin(rel * 0.4 + d)) }} />
            ))}
          </div>
        )}

        {messages.slice(0, 3).map((m, idx) => {
          const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 7) / 14)));
          const isRight = m.sender === "right";
          return (
            <div
              key={idx}
              style={{
                alignSelf: isRight ? "flex-end" : "flex-start",
                maxWidth: "82%",
                padding: "18px 24px",
                borderRadius: 18,
                backgroundColor: isRight ? "#FF3B1D" : "rgba(255, 255, 255, 0.1)",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: isVertical ? 24 : 26,
                lineHeight: 1.35,
                transform: `translateY(${((1 - p) * 28).toFixed(1)}px) scale(${(0.88 + 0.12 * p).toFixed(4)})`,
                opacity: Math.min(1, p * 1.4),
              }}
            >
              {stripBannedDashes(m.text)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
