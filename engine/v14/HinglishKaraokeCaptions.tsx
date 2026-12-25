import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface WhisperWord {
  text: string;
  start: number;
  end: number;
  highlightColor?: string;
}

export interface HinglishKaraokeCaptionsProps {
  words: WhisperWord[];
  maxWordsPerChunk?: number;
  topPx?: number;
  activeColor?: string;
  fontSizePx?: number;
}

/**
 * Strips unsupported pictorial emoji glyphs that render as tofu boxes ([ ])
 * in headless Chromium while preserving crisp Romanized Hinglish + ₹ currency.
 */
export function sanitizeEmojiTofu(input: string): string {
  return input
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * NJ Studio OS v14.0 - Romanized Hinglish Karaoke Captions
 * Bold condensed italic display type (62px, -1.5deg slant), crisp black stroke + shadow,
 * active spoken word pops 1.12x, ZERO solid black backdrop rectangles.
 */
export const HinglishKaraokeCaptions: React.FC<HinglishKaraokeCaptionsProps> = ({
  words,
  maxWordsPerChunk = 3,
  topPx = 1090,
  activeColor = "#C3FF2D",
  fontSizePx = 62,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const chunks: { words: WhisperWord[]; start: number; end: number }[] = [];
  for (let i = 0; i < words.length; i += maxWordsPerChunk) {
    const slice = words.slice(i, i + maxWordsPerChunk);
    if (slice.length === 0) continue;
    chunks.push({
      words: slice,
      start: slice[0].start,
      end: slice[slice.length - 1].end + 0.08,
    });
  }

  const activeChunk = chunks.find((c) => currentTime >= c.start && currentTime <= c.end);
  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: topPx,
        maxHeight: 150,
        zIndex: 70,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: 18,
          rowGap: 6,
          textAlign: "center",
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const cleanText = sanitizeEmojiTofu(w.text);
          if (!cleanText) return null;
          const isActive = currentTime >= w.start && currentTime <= w.end + 0.04;
          return (
            <span
              key={`${cleanText}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: "'Montserrat', 'Inter', 'Segoe UI', 'Nirmala UI', Arial, sans-serif",
                fontSize: fontSizePx,
                fontWeight: 900,
                fontStyle: "italic",
                lineHeight: 1.04,
                letterSpacing: "-0.025em",
                margin: "0 6px",
                color: isActive ? (w.highlightColor ?? activeColor) : "#FFFFFF",
                transform: `skewX(-1.5deg) scale(${isActive ? 1.12 : 1})`,
                WebkitTextStroke: "2.5px rgba(0, 0, 0, 0.92)",
                textShadow: "0 6px 18px rgba(0, 0, 0, 0.88)",
              }}
            >
              {cleanText}
            </span>
          );
        })}
      </div>
    </div>
  );
};
