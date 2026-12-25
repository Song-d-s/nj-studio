import React from "react";
import { useCurrentFrame } from "remotion";
import {
  Box,
  Circle,
  Highlight,
  StrikeThrough,
  Underline,
} from "@remotion/rough-notation";
import { MacOSCursor } from "@remotion/mac-cursors";
import { aeSnap } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — HAND-DRAWN CALLOUTS & MACOS CURSOR
// Location: .\engine\primitives\doc_v9\HandDrawnCallout.tsx
// ============================================================================

export type RoughCalloutKind =
  | "highlight"
  | "circle"
  | "box"
  | "underline"
  | "strike-through";

export interface HandDrawnCalloutProps {
  children: React.ReactNode;
  kind?: RoughCalloutKind;
  color?: string;
  strokeWidth?: number;
  padding?: number;
  startFrame?: number;
  durationFrames?: number;
  seed?: number;
  showCursor?: boolean;
  cursorFrom?: { x: number; y: number };
  cursorTo?: { x: number; y: number };
  cursorType?: "default" | "pointer" | "text";
}

export const HandDrawnCallout: React.FC<HandDrawnCalloutProps> = ({
  children,
  kind = "highlight",
  color = "#FF3B1D",
  strokeWidth = 4,
  padding = 6,
  startFrame = 0,
  durationFrames = 20,
  seed = 7,
  showCursor = false,
  cursorFrom = { x: 180, y: 120 },
  cursorTo = { x: 24, y: 18 },
  cursorType = "pointer",
}) => {
  const frame = useCurrentFrame();
  const rawP = Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationFrames)));
  const progress = aeSnap(rawP);

  const curX = cursorFrom.x + (cursorTo.x - cursorFrom.x) * progress;
  const curY = cursorFrom.y + (cursorTo.y - cursorFrom.y) * progress;

  const padObj = { top: padding, right: padding, bottom: padding, left: padding };

  const renderAnnotation = () => {
    switch (kind) {
      case "circle":
        return (
          <Circle progress={progress} color={color} strokeWidth={strokeWidth} padding={padObj} seed={seed}>
            {children}
          </Circle>
        );
      case "box":
        return (
          <Box progress={progress} color={color} strokeWidth={strokeWidth} padding={padObj} seed={seed}>
            {children}
          </Box>
        );
      case "underline":
        return (
          <Underline progress={progress} color={color} strokeWidth={strokeWidth} padding={{ top: padding }} seed={seed}>
            {children}
          </Underline>
        );
      case "strike-through":
        return (
          <StrikeThrough progress={progress} color={color} strokeWidth={strokeWidth} seed={seed}>
            {children}
          </StrikeThrough>
        );
      case "highlight":
      default:
        return (
          <Highlight progress={progress} color={color} padding={padObj} seed={seed}>
            {children}
          </Highlight>
        );
    }
  };

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {renderAnnotation()}
      {showCursor && rawP > 0 && (
        <span
          style={{
            position: "absolute",
            left: curX,
            top: curY,
            width: 34,
            height: 34,
            pointerEvents: "none",
            zIndex: 30,
          }}
        >
          <MacOSCursor cursor={cursorType} style={{ width: 34, height: 34 }} />
        </span>
      )}
    </span>
  );
};
