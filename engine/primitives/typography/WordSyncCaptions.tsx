import React from "react";
import { useCurrentFrame } from "remotion";

export interface WordTimestamp {
  w: string;
  s: number; // start time in seconds
  e: number; // end time in seconds
}

export interface WordSyncCaptionsProps {
  words: WordTimestamp[];
  chunkSize?: number; // 2-4 words per chunk
  activeColor?: string;
  inactiveColor?: string;
  glowColor?: string;
  fontSize?: number;
  bottomPositionPx?: number; // strictly ends above y: 1248
  showScrim?: boolean;
}

/**
 * WordSyncCaptions — Preset 2: Word-by-Word Pop Sync Captions
 * Consumes faster-whisper word timestamps, chunks 2–4 words,
 * highlights active word with 1.12x scale bounce + accent color swap.
 * Strict edge hygiene: margin: 0 8px on spans, ends by y <= 1248.
 */
export const WordSyncCaptions: React.FC<WordSyncCaptionsProps> = ({
  words,
  chunkSize = 3,
  activeColor = "#D4AF37",
  inactiveColor = "#EDE8DC",
  glowColor = "rgba(212, 175, 55, 0.75)",
  fontSize = 58,
  bottomPositionPx = 680, // Safe zone placement: y ~ 1100-1240
  showScrim = false,
}) => {
  const frame = useCurrentFrame();
  const time = frame / 30;

  // Find active word index based on time
  const activeWordIndex = words.findIndex((w) => time >= w.s && time <= w.e);

  // Group into 2-4 word chunks
  let chunkWords: WordTimestamp[] = [];
  if (activeWordIndex >= 0) {
    const chunkStart = Math.floor(activeWordIndex / chunkSize) * chunkSize;
    chunkWords = words.slice(chunkStart, chunkStart + chunkSize);
  } else if (words.length > 0) {
    // Check if between words: show upcoming chunk
    const nextIdx = words.findIndex((w) => w.s > time);
    if (nextIdx >= 0) {
      const chunkStart = Math.floor(nextIdx / chunkSize) * chunkSize;
      chunkWords = words.slice(chunkStart, chunkStart + chunkSize);
    }
  }

  return (
    <>
      {/* Subtle bottom gradient scrim (never an ugly dark box) */}
      {showScrim && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 480,
            background:
              "linear-gradient(to top, rgba(6,7,10,0.85) 0%, rgba(6,7,10,0.4) 60%, transparent 100%)",
            pointerEvents: "none",
            zIndex: 40,
          }}
        />
      )}

      {/* Floating Karaoke Word Container */}
      <div
        style={{
          position: "absolute",
          bottom: bottomPositionPx,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          zIndex: 50,
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        {chunkWords.map((wordObj, idx) => {
          const isActive = time >= wordObj.s && time <= wordObj.e;
          return (
            <span
              key={`${wordObj.w}-${idx}`}
              style={{
                fontFamily: "'Anton', sans-serif",
                fontSize,
                fontWeight: 900,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                color: isActive ? activeColor : inactiveColor,
                display: "inline-block",
                margin: "0 10px", // Strict Law 3: Zero glued words
                transform: isActive ? "scale(1.12)" : "scale(1.0)",
                WebkitTextStroke: "2.5px #060709",
                paintOrder: "stroke fill",
                textShadow: isActive
                  ? `0 3px 6px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.9), 0 0 28px ${glowColor}`
                  : "0 3px 6px rgba(0,0,0,0.95), 0 8px 18px rgba(0,0,0,0.9)",
                transition: "transform 0.08s ease-out, color 0.08s ease-out",
                willChange: "transform, color",
              }}
            >
              {wordObj.w}
            </span>
          );
        })}
      </div>
    </>
  );
};

