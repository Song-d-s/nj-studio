/**
 * NJ Studio OS v12.0 — Kinetic Mask & Beat-Locked Typography Primitives
 * Zero static holds, zero black scrims, zero em/en dashes.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { hyperSnap, localProgress, whipCurve } from "./HyperKineticTimeline";

export interface TextMaskPortalProps {
  text: string;
  startFrame: number;
  durationFrames: number;
  fontFamily?: string;
  /** Optional subtle accent rim color */
  accentColor?: string;
}

/**
 * Giant bold text ("NJ") that rapidly slams in and zooms through its interior
 * (scale 1 -> 18) to propel the camera into the next 3D scene.
 */
export const TextMaskPortal: React.FC<TextMaskPortalProps> = ({
  text,
  startFrame,
  durationFrames,
  fontFamily = "'Montserrat', sans-serif",
  accentColor = "#00E5FF",
}) => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, startFrame, durationFrames);
  if (frame < startFrame || frame > startFrame + durationFrames) return null;

  // Phase 1 (0..0.38): violent snap in; Phase 2 (0.38..1.0): fly-through zoom 1 -> 18
  const enterP = hyperSnap(Math.min(1, p / 0.38));
  const zoomP = p > 0.38 ? whipCurve((p - 0.38) / 0.62) : 0;
  const scale = (0.72 + enterP * 0.28) * (1 + zoomP * 17.5);
  const opacity = p > 0.85 ? Math.max(0, 1 - (p - 0.85) / 0.15) : 1;
  const rot = (1 - enterP) * -4 + zoomP * 6;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 900,
          fontSize: 340,
          lineHeight: 0.9,
          letterSpacing: "-0.04em",
          color: "transparent",
          WebkitTextStroke: `4px ${accentColor}`,
          backgroundImage:
            "linear-gradient(135deg, #FFFFFF 0%, #7DD3FC 45%, #A78BFA 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          transform: `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`,
          filter: `drop-shadow(0 0 36px ${accentColor}88)`,
          willChange: "transform, opacity",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export interface BeatStrobeWordProps {
  words: Array<{
    text: string;
    startFrame: number;
    endFrame: number;
    accent?: string;
    size?: number;
  }>;
  fontFamily?: string;
}

/**
 * Snaps word-by-word on beat hits with scale pop (1.18 -> 1.0)
 * and a 4-frame chromatic split that locks back to 0px.
 */
export const BeatStrobeWord: React.FC<BeatStrobeWordProps> = ({
  words,
  fontFamily = "'Montserrat', sans-serif",
}) => {
  const frame = useCurrentFrame();
  const active = words.find((w) => frame >= w.startFrame && frame < w.endFrame);
  if (!active) return null;

  const dt = frame - active.startFrame;
  const snap = hyperSnap(Math.min(1, dt / 8));
  const scale = 1.18 - 0.18 * snap;
  const chromaOffset = dt < 4 ? (4 - dt) * 2.2 : 0;
  const fontSize = active.size ?? 156;
  const accent = active.accent ?? "#00E5FF";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          fontFamily,
          fontWeight: 900,
          fontSize,
          letterSpacing: "-0.03em",
          transform: `scale(${scale.toFixed(4)})`,
          willChange: "transform",
        }}
      >
        {chromaOffset > 0.1 && (
          <>
            <span
              style={{
                position: "absolute",
                inset: 0,
                color: "#00E5FF",
                opacity: 0.72,
                transform: `translateX(${-chromaOffset}px)`,
              }}
            >
              {active.text}
            </span>
            <span
              style={{
                position: "absolute",
                inset: 0,
                color: "#FF2A85",
                opacity: 0.72,
                transform: `translateX(${chromaOffset}px)`,
              }}
            >
              {active.text}
            </span>
          </>
        )}
        <span
          style={{
            position: "relative",
            color: "#FFFFFF",
            textShadow: `0 10px 40px ${accent}66`,
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};

export interface AsymmetricSplitCutProps {
  startFrame: number;
  durationFrames: number;
  angleDeg?: number;
  colorA?: string;
  colorB?: string;
  children: React.ReactNode;
}

/**
 * Dynamic diagonal clip-path reveal replacing flat full-screen crossfades.
 */
export const AsymmetricSplitCut: React.FC<AsymmetricSplitCutProps> = ({
  startFrame,
  durationFrames,
  angleDeg = 12,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > startFrame + durationFrames) return null;

  const enter = hyperSnap(localProgress(frame, startFrame, Math.min(10, durationFrames * 0.3)));
  const skewOffset = Math.tan((angleDeg * Math.PI) / 180) * 50;
  const xEdge = enter * (100 + skewOffset);

  const clip = `polygon(0% 0%, ${Math.min(100, xEdge).toFixed(2)}% 0%, ${Math.max(
    0,
    Math.min(100, xEdge - skewOffset)
  ).toFixed(2)}% 100%, 0% 100%)`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: clip,
        willChange: "clip-path",
      }}
    >
      {children}
    </div>
  );
};
