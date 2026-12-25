import React from "react";
import { Img, OffthreadVideo } from "remotion";

export interface TextBehindSubjectLayerProps {
  /** Background video/image/stage layer */
  background: React.ReactNode;
  /** Typography, giant counter, or vector graphic rendered strictly BEHIND the foreground subject */
  behindSubject: React.ReactNode;
  /** Pre-computed alpha foreground cutout (.png or VP9/transparent .webm/.mov matte clip) */
  subjectSrc: string;
  subjectType?: "image" | "video";
  subjectScale?: number;
  subjectOffsetY?: number;
  dropShadowCss?: string;
  /** Optional foreground HUD or captions sitting in front of the subject */
  foregroundOverlay?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * TextBehindSubjectLayer — NJ Studio OS v6.6 Compositing Helper
 * 3-Layer Z-stack: [Background] -> [Behind-Subject Typography] -> [Foreground Alpha Subject Matte]
 * Use engine/preprocess/subject_matte.py for automated local rembg/chromakey alpha pre-pass.
 */
export const TextBehindSubjectLayer: React.FC<TextBehindSubjectLayerProps> = ({
  background,
  behindSubject,
  subjectSrc,
  subjectType = "image",
  subjectScale = 1.0,
  subjectOffsetY = 0,
  dropShadowCss = "0 24px 48px rgba(0, 0, 0, 0.72)",
  foregroundOverlay,
  style,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Layer 0: Background */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>{background}</div>

      {/* Layer 1: Giant Text / Data Graphic Behind Subject */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        {behindSubject}
      </div>

      {/* Layer 2: Pre-Matted Foreground Subject Cutout */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
          pointerEvents: "none",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transform: `translate3d(0, ${subjectOffsetY}px, 0) scale(${subjectScale})`,
          filter: `drop-shadow(${dropShadowCss})`,
        }}
      >
        {subjectType === "video" ? (
          <OffthreadVideo
            src={subjectSrc}
            transparent
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={subjectSrc}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        )}
      </div>

      {/* Layer 3: Optional Foreground Captions / HUD */}
      {foregroundOverlay && (
        <div style={{ position: "absolute", inset: 0, zIndex: 20, pointerEvents: "none" }}>
          {foregroundOverlay}
        </div>
      )}
    </div>
  );
};

