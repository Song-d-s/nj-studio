import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface SurgicalSplitScreenProps {
  /** Speaker video node rendered full-bleed inside top 0..640 and softly blurred below y=1248 */
  speakerContent: React.ReactNode;
  /** Ambient blurred background clone of the speaker footage for y > 1248 (prevents dead black void) */
  ambientBackdropContent?: React.ReactNode;
  /** Interactive light-mode UI card rendered strictly inside y=648..1235, centered at x=36..1044 */
  uiProofContent: React.ReactNode;
  /** Frame range during which the 50/50 split-screen proof burst is active (cap at 2.8s-3.5s) */
  splitStartFrame: number;
  splitEndFrame: number;
  /** Optional glowing seam accent color */
  dividerColor?: string;
}

/**
 * NJ Studio OS v14.0 - Surgical 70/30 Split-Screen Wipe
 * Smooth spring transition between 100% Full-Screen speaker and 50/50 Split-Screen.
 * Eliminates dead #000000 voids below y=1248 with a soft blurred ambient continuation.
 */
export const SurgicalSplitScreen: React.FC<SurgicalSplitScreenProps> = ({
  speakerContent,
  ambientBackdropContent,
  uiProofContent,
  splitStartFrame,
  splitEndFrame,
  dividerColor = "#C3FF2D",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - splitStartFrame),
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.85 },
  });

  const exit = spring({
    frame: Math.max(0, frame - splitEndFrame),
    fps,
    config: { damping: 16, stiffness: 200, mass: 0.85 },
  });

  const splitActive = frame >= splitStartFrame && frame < splitEndFrame + 24;
  const amount =
    frame < splitStartFrame
      ? 0
      : frame < splitEndFrame
        ? enter
        : Math.max(0, 1 - exit);

  const speakerHeight = interpolate(amount, [0, 1], [1920, 642]);
  const uiTranslateY = interpolate(amount, [0, 1], [680, 0]);

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", background: "#0C0E14" }}>
      {/* Soft blurred ambient continuation below y=1248 (zero dead #000000 void!) */}
      {splitActive && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 642,
            width: 1080,
            height: 1278,
            overflow: "hidden",
            opacity: amount * 0.55,
            filter: "blur(24px) saturate(1.18)",
            transform: "scale(1.12)",
          }}
        >
          {ambientBackdropContent ?? speakerContent}
        </div>
      )}

      {/* Subtle warm scrim over blurred lower extension for readability */}
      {splitActive && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 642,
            width: 1080,
            height: 1278,
            background: "linear-gradient(180deg, rgba(12,14,20,0.22) 0%, rgba(12,14,20,0.52) 100%)",
            opacity: amount,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Speaker Video Container: Full-Screen (1920) -> Top Half (642) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: speakerHeight,
          overflow: "hidden",
          zIndex: 10,
        }}
      >
        {speakerContent}
      </div>

      {/* Glowing seam divider at y=642 */}
      {amount > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 640,
            width: 1080,
            height: 4,
            background: dividerColor,
            boxShadow: `0 0 20px ${dividerColor}`,
            opacity: amount,
            zIndex: 30,
          }}
        />
      )}

      {/* Centered light-mode interactive UI strictly inside y=648..1235, x=36..1044 */}
      {amount > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 648,
            width: 1008,
            height: 587,
            zIndex: 25,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translate3d(0, ${uiTranslateY}px, 0)`,
            opacity: amount,
            overflow: "hidden",
            borderRadius: 28,
          }}
        >
          {uiProofContent}
        </div>
      )}
    </div>
  );
};
