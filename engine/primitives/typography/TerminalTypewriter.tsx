import React from "react";
import { useCurrentFrame } from "remotion";

export interface TerminalTypewriterProps {
  text: string;
  framesPerChar?: number; // default 2 frames
  promptSymbol?: string; // default "$ "
  color?: string; // default #00E5FF (tech cyan) or #10B981
  promptColor?: string; // default #D4AF37
  fontSize?: number;
  style?: React.CSSProperties;
}

/**
 * TerminalTypewriter — Preset 8: Terminal Typewriter Cursor
 * JetBrains Mono reveals at 2 frames/char with blinking block cursor █
 * for court dockets, code excerpts, and cyber investigations.
 */
export const TerminalTypewriter: React.FC<TerminalTypewriterProps> = ({
  text,
  framesPerChar = 2,
  promptSymbol = "$ ",
  color = "#00E5FF",
  promptColor = "#D4AF37",
  fontSize = 28,
  style = {},
}) => {
  const frame = useCurrentFrame();

  const charsVisible = Math.min(
    text.length,
    Math.max(0, Math.floor(frame / framesPerChar))
  );
  const currentText = text.slice(0, charsVisible);

  // Blinking block cursor: █ (blinks every 6 frames)
  const showCursor = Math.floor(frame / 6) % 2 === 0;

  return (
    <div
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize,
        lineHeight: 1.4,
        color,
        letterSpacing: "0.06em",
        textShadow: `0 0 16px ${color}66`,
        display: "inline-block",
        ...style,
      }}
    >
      {promptSymbol && (
        <span style={{ color: promptColor, fontWeight: 700 }}>
          {promptSymbol}
        </span>
      )}
      <span>{currentText}</span>
      <span
        style={{
          color,
          opacity: showCursor ? 1 : 0,
          marginLeft: 2,
        }}
      >
        █
      </span>
    </div>
  );
};

