import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface CaptionWord {
  w: string;
  s: number;
  e: number;
}

export interface CaptionChunk {
  chunkIndex?: number;
  chunk_index?: number;
  start: number;
  end: number;
  words: CaptionWord[];
  text: string;
}

export interface FloatingCaptionsProps {
  words: CaptionWord[] | { words: CaptionWord[]; chunks?: CaptionChunk[] };
  chunks?: CaptionChunk[];
  currentTime?: number;
  currentSceneTime?: number;
  theme?: "kinetic-01" | "aarit" | "beast" | "gaming-stream" | "hustle";
  surfaceMode?: "dark" | "light";
  yPosition?: number; // strictly <= 1248 on 1920 canvas
  darkScrim?: boolean;
  maxWordsPerChunk?: number;
}

const SHOCK_WORDS = new Set([
  "HIDING",
  "SKUNK",
  "APE",
  "BIGFOOT",
  "UFO",
  "BROKE",
  "BRAIN",
  "WARNING",
  "DANGER",
  "DEAD",
  "SECRET",
  "LEAK",
  "GLITCH",
  "SHOCKED"
]);

const TECH_WORDS = new Set([
  "ENGINE",
  "PHYSICS",
  "AI",
  "CODE",
  "SYSTEM",
  "WATER",
  "ROCKSTAR",
  "TRAFFIC",
  "METACRITIC",
  "NETWORK"
]);

/**
 * Checks if a word is a countdown rank or list marker (5., #1, Five, Four, Three, Two, One, And one).
 */
const isRankMarker = (word: string, nextWord?: string, prevWord?: string): boolean => {
  const clean = word.replace(/[^A-Za-z0-9#]/g, "").toUpperCase();
  const prevClean = prevWord ? prevWord.replace(/[^A-Za-z0-9#]/g, "").toUpperCase() : "";

  // If previous word was 'AND', 'NUMBER', or 'RANK', do not split this compound rank
  if (prevClean === "AND" || prevClean === "NUMBER" || prevClean === "RANK") {
    return false;
  }

  if (/^[1-9]\.?$/.test(word) || /^#[1-9]$/.test(clean)) return true;
  if (/^(FIVE|FOUR|THREE|TWO|ONE|NUMBER|RANK)$/.test(clean)) return true;
  if (clean === "AND" && nextWord) {
    const nextClean = nextWord.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (nextClean === "ONE") return true;
  }
  return false;
};

/**
 * Checks if a word terminates a sentence (. ! ?).
 */
const isSentenceTerminator = (word: string): boolean => {
  return /[.!?]$/.test(word.trim());
};

export const FloatingCaptions: React.FC<FloatingCaptionsProps> = ({
  words,
  chunks: explicitChunks,
  currentTime,
  currentSceneTime,
  theme = "beast",
  surfaceMode = "dark",
  yPosition = 1130, // Guarantees 58px font finishes strictly before y: 1248
  darkScrim = false,
  maxWordsPerChunk = 3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawTime = currentSceneTime !== undefined ? currentSceneTime : currentTime;
  const time = rawTime !== undefined ? rawTime : frame / fps;

  // Normalize words input
  const wordsList = useMemo<CaptionWord[]>(() => {
    if (!words) return [];
    if (Array.isArray(words)) return words;
    if (typeof words === "object" && Array.isArray((words as any).words)) {
      return (words as any).words;
    }
    return [];
  }, [words]);

  // Extract explicit chunks if supplied directly or nested in words object
  const precomputedChunks = useMemo<CaptionChunk[] | undefined>(() => {
    if (explicitChunks && explicitChunks.length > 0) return explicitChunks;
    if (words && typeof words === "object" && !Array.isArray(words) && Array.isArray((words as any).chunks)) {
      return (words as any).chunks;
    }
    return undefined;
  }, [explicitChunks, words]);

  // Partition words into semantic chunks respecting hard rank & sentence boundaries
  const chunks = useMemo<CaptionChunk[]>(() => {
    if (precomputedChunks && precomputedChunks.length > 0) {
      return precomputedChunks;
    }

    if (!wordsList || wordsList.length === 0) return [];

    const result: CaptionChunk[] = [];
    let currentWords: CaptionWord[] = [];

    for (let i = 0; i < wordsList.length; i++) {
      const currentWord = wordsList[i];
      const nextWord = i + 1 < wordsList.length ? wordsList[i + 1].w : undefined;
      let mustSplit = false;

      if (currentWords.length > 0) {
        const prevWord = currentWords[currentWords.length - 1].w;
        // Hard Boundary Rule 1: Previous word finished a sentence
        if (isSentenceTerminator(prevWord)) {
          mustSplit = true;
        }
        // Hard Boundary Rule 2: Current word is a countdown rank / list marker
        else if (isRankMarker(currentWord.w, nextWord, prevWord)) {
          mustSplit = true;
        }
        // Hard Boundary Rule 3: Reached max words per chunk
        else if (currentWords.length >= maxWordsPerChunk) {
          mustSplit = true;
        }
      }

      if (mustSplit && currentWords.length > 0) {
        result.push({
          chunkIndex: result.length,
          start: currentWords[0].s,
          end: currentWords[currentWords.length - 1].e,
          words: currentWords,
          text: currentWords.map((cw) => cw.w).join(" "),
        });
        currentWords = [];
      }

      currentWords.push(currentWord);
    }

    if (currentWords.length > 0) {
      result.push({
        chunkIndex: result.length,
        start: currentWords[0].s,
        end: currentWords[currentWords.length - 1].e,
        words: currentWords,
        text: currentWords.map((cw) => cw.w).join(" "),
      });
    }

    // Enforce 40ms minimum boundary gap between consecutive chunks
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i].end > result[i + 1].start - 0.04) {
        result[i].end = Math.max(result[i].start + 0.08, result[i + 1].start - 0.04);
        result[i].words[result[i].words.length - 1].e = result[i].end;
      }
    }

    return result;
  }, [precomputedChunks, wordsList, maxWordsPerChunk]);

  if (!wordsList || wordsList.length === 0 || chunks.length === 0) {
    return null;
  }

  // Strictly return null if before first word or after last word
  if (time < wordsList[0].s || time > wordsList[wordsList.length - 1].e + 0.08) {
    return null;
  }

  // Find active chunk by time window
  const activeChunk = chunks.find((c) => time >= c.start && time <= c.end + 0.10);

  // If outside all chunks or in dead silence between phrases, return null (never fall back to chunks[0])
  if (!activeChunk) {
    return null;
  }

  // Hard safety: never render chunk 0 if time is beyond chunk 0's actual end time
  const activeIdx = activeChunk.chunkIndex ?? activeChunk.chunk_index ?? 0;
  if (activeIdx === 0 && time > activeChunk.end + 0.10) {
    return null;
  }

  return (
    <>
      {/* Optional Dark Bottom Scrim on Bright Scenes */}
      {darkScrim && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 480,
            background:
              "linear-gradient(to top, rgba(5, 7, 11, 0.95) 0%, rgba(5, 7, 11, 0.65) 55%, transparent 100%)",
            pointerEvents: "none",
            zIndex: 45,
          }}
        />
      )}

      {/* Captions Container (legacy default 1160px; v7.0 Apex targets 1380-1460px band) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: Math.min(yPosition, 1460),
          display: "inline-flex",
          flexDirection: "row",
          flexWrap: "wrap",
          columnGap: 18,
          rowGap: 8,
          justifyContent: "center",
          alignItems: "center",
          padding: "0 30px",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        {activeChunk.words.map((item, idx) => {
          const isActive = time >= item.s && time <= item.e;
          const cleanUpper = item.w.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
          const isShock = SHOCK_WORDS.has(cleanUpper);
          const isTech = TECH_WORDS.has(cleanUpper);
          const isLightSurface = surfaceMode === "light";

          // Emotion coding on dark vs crisp vermilion/charcoal on light surfaces
          let activeColor = isLightSurface ? "#FF3B1D" : "#FFD43B";
          let activeGlow = isLightSurface
            ? "0 0 18px rgba(255, 59, 29, 0.32)"
            : "0 0 25px rgba(255, 212, 59, 0.95)";

          if (!isLightSurface && isShock) {
            activeColor = "#FF2A55";
            activeGlow = "0 0 30px rgba(255, 42, 85, 0.95)";
          } else if (!isLightSurface && isTech) {
            activeColor = "#00E5FF";
            activeGlow = "0 0 25px rgba(0, 229, 255, 0.95)";
          }

          const inactiveColor = isLightSurface ? "#111214" : "#FFFFFF";
          const strokeSpec = isLightSurface ? "1.5px #FFFFFF" : "2.5px #060709";
          const shadowSpec = isLightSurface
            ? isActive
              ? `${activeGlow}, 0 2px 8px rgba(17,18,20,0.18)`
              : "0 2px 8px rgba(17,18,20,0.16)"
            : isActive
            ? `${activeGlow}, 0 3px 0 #000000, 0 8px 20px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,1)`
            : "0 3px 0 #000000, 0 8px 20px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,1)";

          return (
            <React.Fragment key={`${activeIdx}-${idx}-${item.w}`}>
              <span
                style={{
                  display: "inline-block",
                  margin: "0 8px", // Law 3: Zero glued words on active & inactive (guarantees >= 16px gap)
                  fontFamily: "'Montserrat-Black', 'Inter-Black', sans-serif",
                  fontSize: "58px",
                  fontWeight: 900,
                  letterSpacing: "0.03em",
                  textTransform: "uppercase",
                  color: isActive ? activeColor : inactiveColor,
                  transform: isActive ? "scale(1.12)" : "scale(1.0)",
                  transition: "transform 0.06s ease-out, color 0.06s ease-out",
                  WebkitTextStroke: strokeSpec,
                  paintOrder: "stroke fill",
                  textShadow: shadowSpec,
                }}
              >
                {item.w}
              </span>
              {idx < activeChunk.words.length - 1 ? " " : null}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
};

export default FloatingCaptions;
