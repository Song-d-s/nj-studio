import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, useCurrentFrame } from "remotion";
import {
  aeOvershootScale,
  aeSnap,
  aeWhipBlur,
  stripBannedDashes,
} from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v8.1 — ELITE REEL & 2.5D/3D MOTION PRIMITIVES
// Location: .\engine\primitives\fx\EliteReelPrimitives.tsx
// ============================================================================

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

// ----------------------------------------------------------------------------
// 1. GlowingCursorUIZoom (Reel #2 Standard)
// ----------------------------------------------------------------------------
export interface GlowingCursorUIZoomProps {
  src: string;
  isVideo?: boolean;
  targetX: number; // 0..1 normalized X
  targetY: number; // 0..1 normalized Y
  startFrame?: number;
  zoomStartFrame?: number;
  zoomScale?: number;
  tiltDeg?: { rotateX?: number; rotateY?: number };
  width?: number;
  height?: number;
  cursorColor?: string;
  dimInactiveOpacity?: number;
  borderRadius?: number;
}

export const GlowingCursorUIZoom: React.FC<GlowingCursorUIZoomProps> = ({
  src,
  isVideo = false,
  targetX,
  targetY,
  startFrame = 0,
  zoomStartFrame = 18,
  zoomScale = 1.85,
  tiltDeg = { rotateX: 8, rotateY: -6 },
  width = 920,
  height = 620,
  cursorColor = "#3B82F6",
  dimInactiveOpacity = 0.42,
  borderRadius = 22,
}) => {
  const frame = useCurrentFrame();
  const entryP = clamp01((frame - startFrame) / 14);
  const entryScale = aeOvershootScale(entryP, 0.92, 1.03);

  // Cursor glides from bottom-right (0.82, 0.85) to (targetX, targetY)
  const glideP = aeSnap(clamp01((frame - (startFrame + 4)) / 18));
  const curX = 0.82 + (targetX - 0.82) * glideP;
  const curY = 0.85 + (targetY - 0.85) * glideP;

  // Tap ripple fires when cursor arrives
  const tapRel = frame - (startFrame + zoomStartFrame);
  const rippleP = tapRel >= 0 ? clamp01(tapRel / 22) : 0;
  const rippleScale = 1 + aeSnap(rippleP) * 2.8;
  const rippleOpacity = tapRel >= 0 ? 1 - rippleP : 0;

  // Smooth zoom into active target using aeSnap
  const zoomP = aeSnap(clamp01((frame - (startFrame + zoomStartFrame + 2)) / 24));
  const activeZoom = 1 + (zoomScale - 1) * zoomP;
  const rx = (tiltDeg.rotateX ?? 8) * (1 - zoomP * 0.55);
  const ry = (tiltDeg.rotateY ?? -6) * (1 - zoomP * 0.55);

  // Pan toward target as zoom increases
  const originX = `${(targetX * 100).toFixed(1)}%`;
  const originY = `${(targetY * 100).toFixed(1)}%`;

  return (
    <div
      style={{
        width,
        height,
        perspective: 1200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.22)",
          boxShadow: "0 28px 64px rgba(0,0,0,0.42)",
          transform: `scale(${entryScale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
          backgroundColor: "#0B0D12",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            transformOrigin: `${originX} ${originY}`,
            transform: `scale(${activeZoom}) rotate(0.01deg)`,
          }}
        >
          {isVideo ? (
            <OffthreadVideo
              src={src}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <Img
              src={src}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}

          {/* Dim non-active UI via radial spotlight centered on (targetX, targetY) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              opacity: zoomP,
              background: `radial-gradient(circle 150px at ${originX} ${originY}, rgba(0,0,0,0) 0%, rgba(0,0,0,${dimInactiveOpacity}) 100%)`,
            }}
          />

          {/* Tap ripple */}
          {rippleOpacity > 0 && (
            <div
              style={{
                position: "absolute",
                left: `${(targetX * 100).toFixed(2)}%`,
                top: `${(targetY * 100).toFixed(2)}%`,
                width: 44,
                height: 44,
                marginLeft: -22,
                marginTop: -22,
                borderRadius: "50%",
                border: `3px solid ${cursorColor}`,
                transform: `scale(${rippleScale})`,
                opacity: rippleOpacity,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Glowing touch/click cursor */}
          <div
            style={{
              position: "absolute",
              left: `${(curX * 100).toFixed(2)}%`,
              top: `${(curY * 100).toFixed(2)}%`,
              width: 28,
              height: 28,
              marginLeft: -14,
              marginTop: -14,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              border: `3px solid ${cursorColor}`,
              boxShadow: `0 0 22px 6px ${cursorColor}`,
              transform: `scale(${tapRel >= 0 && tapRel < 8 ? 0.84 : 1})`,
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 2. FigmaSelectionCaption (Reel #3 Standard)
// ----------------------------------------------------------------------------
export interface CaptionWordToken {
  w: string;
  s: number;
  e: number;
}

export interface FigmaSelectionCaptionProps {
  words: CaptionWordToken[];
  currentTime: number;
  activeColor?: string;
  textColor?: string;
  fontSize?: number;
  yPosition?: number;
  maxWordsPerLine?: number;
}

export const FigmaSelectionCaption: React.FC<FigmaSelectionCaptionProps> = ({
  words,
  currentTime,
  activeColor = "#3B82F6",
  textColor = "#121212",
  fontSize = 46,
  yPosition = 1420,
  maxWordsPerLine = 5,
}) => {
  if (!words || words.length === 0) return null;

  // Find active word index
  const activeIdx = words.findIndex(
    (tok) => currentTime >= tok.s && currentTime <= tok.e + 0.08
  );
  if (activeIdx < 0) return null;

  const chunkIdx = Math.floor(activeIdx / maxWordsPerLine);
  const startIdx = chunkIdx * maxWordsPerLine;
  const slice = words.slice(startIdx, startIdx + maxWordsPerLine);

  const anchorStyle: React.CSSProperties = {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: "#FFFFFF",
    border: `2px solid ${activeColor}`,
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        position: "absolute",
        top: yPosition,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 16,
        rowGap: 10,
        pointerEvents: "none",
      }}
    >
      {slice.map((tok, i) => {
        const globalIdx = startIdx + i;
        const isActive = globalIdx === activeIdx;
        const cleanWord = stripBannedDashes(tok.w);

        return (
          <span
            key={`${globalIdx}-${cleanWord}`}
            style={{
              position: "relative",
              display: "inline-block",
              padding: isActive ? "4px 12px" : "4px 6px",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 800,
              fontSize,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: isActive ? activeColor : textColor,
              backgroundColor: isActive ? "rgba(59,130,246,0.12)" : "transparent",
              border: isActive ? `2px solid ${activeColor}` : "2px solid transparent",
            }}
          >
            {cleanWord}
            {isActive && (
              <>
                <span style={{ ...anchorStyle, top: -5, left: -5 }} />
                <span style={{ ...anchorStyle, top: -5, right: -5 }} />
                <span style={{ ...anchorStyle, bottom: -5, left: -5 }} />
                <span style={{ ...anchorStyle, bottom: -5, right: -5 }} />
              </>
            )}
          </span>
        );
      })}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. StoryProgressTracker (Reel #3 Standard)
// ----------------------------------------------------------------------------
export interface StoryProgressTrackerProps {
  stages: string[];
  activeStageIndex: number;
  stageProgress?: number; // 0..1 within active stage
  metricStart?: number;
  metricEnd?: number;
  metricLabel?: string;
  metricSuffix?: string;
  accentColor?: string;
  inkColor?: string;
  startFrame?: number;
}

const formatCompactMetric = (val: number): string => {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 10_000) return `${Math.round(val / 1_000)}K`;
  return Math.round(val).toLocaleString("en-US");
};

export const StoryProgressTracker: React.FC<StoryProgressTrackerProps> = ({
  stages,
  activeStageIndex,
  stageProgress = 0.65,
  metricStart,
  metricEnd,
  metricLabel,
  metricSuffix = "",
  accentColor = "#3B82F6",
  inkColor = "#121212",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const p = aeSnap(clamp01((frame - startFrame) / 28));
  const total = Math.max(1, stages.length);
  const fillRatio = clamp01(
    (activeStageIndex + clamp01(stageProgress)) / total
  );

  const showMetric =
    typeof metricStart === "number" && typeof metricEnd === "number";
  const currentMetric = showMetric
    ? metricStart! + (metricEnd! - metricStart!) * p
    : 0;

  return (
    <div
      style={{
        width: 900,
        padding: "16px 24px",
        borderRadius: 16,
        backgroundColor: "rgba(255,255,255,0.92)",
        border: "1.5px solid rgba(18,18,18,0.14)",
        boxShadow: "0 12px 28px rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          {stages.map((label, idx) => {
            const done = idx < activeStageIndex;
            const active = idx === activeStageIndex;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: active || done ? accentColor : "rgba(18,18,18,0.22)",
                    boxShadow: active ? `0 0 10px ${accentColor}` : "none",
                  }}
                />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 16,
                    fontWeight: active ? 800 : 600,
                    color: active ? accentColor : inkColor,
                    opacity: active || done ? 1 : 0.48,
                  }}
                >
                  {label}
                </span>
                {idx < stages.length - 1 && (
                  <span style={{ color: "rgba(18,18,18,0.28)", fontSize: 16 }}>-&gt;</span>
                )}
              </div>
            );
          })}
        </div>

        {showMetric && (
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            {metricLabel && (
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 14,
                  color: "rgba(18,18,18,0.6)",
                  fontWeight: 700,
                }}
              >
                {metricLabel}
              </span>
            )}
            <span
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: 28,
                color: accentColor,
              }}
            >
              {formatCompactMetric(currentMetric)}
              {metricSuffix}
            </span>
          </div>
        )}
      </div>

      {/* Glowing progress rail */}
      <div
        style={{
          width: "100%",
          height: 8,
          borderRadius: 999,
          backgroundColor: "rgba(18,18,18,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${(fillRatio * 100).toFixed(1)}%`,
            height: "100%",
            borderRadius: 999,
            backgroundColor: accentColor,
            boxShadow: `0 0 14px ${accentColor}`,
          }}
        />
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 4. Pixel4LayerAtmosphere (Reel #4 @science_in_8bit Standard for @Level99Brain)
// ----------------------------------------------------------------------------
export interface Pixel4LayerAtmosphereProps {
  skyColor?: string;
  moonColor?: string;
  starCount?: number;
  horizonColor?: string;
  cloudOffsetPx?: number;
  lightAngleDeg?: number;
  lightColor?: string;
  particleMode?: "rain" | "snow" | "embers";
  particleCount?: number;
  width?: number;
  height?: number;
  children?: React.ReactNode;
}

export const Pixel4LayerAtmosphere: React.FC<Pixel4LayerAtmosphereProps> = ({
  skyColor = "#0B1026",
  moonColor = "#FDE68A",
  starCount = 24,
  horizonColor = "#172042",
  cloudOffsetPx = 0,
  lightAngleDeg = 18,
  lightColor = "rgba(253,230,138,0.16)",
  particleMode = "snow",
  particleCount = 28,
  width = 1080,
  height = 1920,
  children,
}) => {
  const frame = useCurrentFrame();
  // Strict 2D integer pixel grid (4px pixel unit)
  const pxStep = 4;
  const snapInt = (v: number) => Math.round(v / pxStep) * pxStep;

  const stars = Array.from({ length: starCount }, (_, i) => {
    const x = snapInt(((i * 197 + 43) % (width - 80)) + 40);
    const y = snapInt(((i * 131 + 29) % Math.round(height * 0.42)) + 40);
    const twinkle = (frame + i * 7) % 24 < 18 ? 1 : 0.35;
    return { x, y, twinkle, size: i % 3 === 0 ? 8 : 4 };
  });

  const cloudShift = snapInt(cloudOffsetPx + Math.floor(frame / 4) * 4);

  const particles = Array.from({ length: particleCount }, (_, i) => {
    const speed = particleMode === "rain" ? 16 : 6;
    const baseX = (i * 173 + 31) % width;
    const baseY = (i * 211 + frame * speed) % height;
    const x = snapInt(
      particleMode === "rain" ? baseX - ((frame * 4) % width) : baseX + Math.sin((frame + i * 9) * 0.08) * 12
    );
    const y = snapInt(particleMode === "embers" ? height - baseY : baseY);
    return { x: ((x % width) + width) % width, y };
  });

  const pColor =
    particleMode === "rain"
      ? "#93C5FD"
      : particleMode === "embers"
      ? "#F97316"
      : "#E2E8F0";

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        backgroundColor: skyColor,
        imageRendering: "pixelated",
      }}
    >
      {/* L1: Sky, Pixel Moon & Stars */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 140,
            right: 140,
            width: 88,
            height: 88,
            backgroundColor: moonColor,
            boxShadow: `12px 0 0 0 ${moonColor}, -12px 0 0 0 ${moonColor}, 0 12px 0 0 ${moonColor}, 0 -12px 0 0 ${moonColor}`,
          }}
        />
        {stars.map((st, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: st.x,
              top: st.y,
              width: st.size,
              height: st.size,
              backgroundColor: "#F8FAFC",
              opacity: st.twinkle,
            }}
          />
        ))}
      </AbsoluteFill>

      {/* L2: Far Horizon & Stepped Pixel Clouds */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {[0, 1, 2].map((cIdx) => {
          const cx = snapInt(((cIdx * 420 + cloudShift) % (width + 240)) - 120);
          const cy = snapInt(300 + cIdx * 110);
          return (
            <div
              key={cIdx}
              style={{
                position: "absolute",
                left: cx,
                top: cy,
                width: 180,
                height: 36,
                backgroundColor: "rgba(148,163,184,0.22)",
              }}
            />
          );
        })}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: snapInt(height * 0.34),
            backgroundColor: horizonColor,
            borderTop: "8px solid rgba(255,255,255,0.08)",
          }}
        />
      </AbsoluteFill>

      {/* L3: Hero 16-bit Plate + Motivated Volumetric Light Sweep Cone */}
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 80,
            right: 80,
            width: width * 0.9,
            height: height * 0.85,
            background: `linear-gradient(${180 + lightAngleDeg}deg, ${lightColor} 0%, rgba(0,0,0,0) 75%)`,
            clipPath: "polygon(78% 0%, 96% 0%, 58% 100%, 14% 100%)",
          }}
        />
      </AbsoluteFill>

      {/* L4: Foreground Integer Pixel Particles */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {particles.map((pt, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: pt.x,
              top: pt.y,
              width: particleMode === "rain" ? 4 : 8,
              height: particleMode === "rain" ? 16 : 8,
              backgroundColor: pColor,
              opacity: 0.78,
            }}
          />
        ))}
      </AbsoluteFill>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 5. MultiplaneParallaxStage (AE 2.5D Camera-Null Parallax)
// ----------------------------------------------------------------------------
export interface MultiplaneParallaxStageProps {
  farLayer?: React.ReactNode;
  midLayer?: React.ReactNode;
  heroLayer: React.ReactNode;
  foreLayer?: React.ReactNode;
  truckX?: number;
  truckY?: number;
  dollyScale?: number;
  startFrame?: number;
  durationFrames?: number;
}

export const MultiplaneParallaxStage: React.FC<MultiplaneParallaxStageProps> = ({
  farLayer,
  midLayer,
  heroLayer,
  foreLayer,
  truckX = -36,
  truckY = -18,
  dollyScale = 0.08,
  startFrame = 0,
  durationFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const p = aeSnap(clamp01((frame - startFrame) / Math.max(1, durationFrames)));

  const layerTransform = (depthFactor: number) => {
    const tx = (truckX * depthFactor * p).toFixed(2);
    const ty = (truckY * depthFactor * p).toFixed(2);
    const sc = (1 + dollyScale * depthFactor * p).toFixed(4);
    return `translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotate(0.01deg)`;
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {farLayer && (
        <AbsoluteFill style={{ transform: layerTransform(0.25) }}>
          {farLayer}
        </AbsoluteFill>
      )}
      {midLayer && (
        <AbsoluteFill style={{ transform: layerTransform(0.6) }}>
          {midLayer}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: layerTransform(1.0) }}>
        {heroLayer}
      </AbsoluteFill>
      {foreLayer && (
        <AbsoluteFill style={{ transform: layerTransform(1.45), pointerEvents: "none" }}>
          {foreLayer}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// 6. MatchCutMorphBridge (AE Whip / Geometric Match-Cut Transition)
// ----------------------------------------------------------------------------
export interface MatchCutMorphBridgeProps {
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  transitionFrame: number;
  durationFrames?: number;
  direction?: "left" | "right" | "up" | "down";
  focalScaleMorph?: boolean;
}

export const MatchCutMorphBridge: React.FC<MatchCutMorphBridgeProps> = ({
  outgoing,
  incoming,
  transitionFrame,
  durationFrames = 12,
  direction = "left",
  focalScaleMorph = true,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - transitionFrame;

  if (rel < 0) {
    return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  }
  if (rel >= durationFrames) {
    return <AbsoluteFill>{incoming}</AbsoluteFill>;
  }

  const p = clamp01(rel / Math.max(1, durationFrames));
  const eased = aeSnap(p);
  const vel = Math.sin(p * Math.PI); // peaks mid-whip, 0 at edges
  const blurPx = aeWhipBlur(vel, 6);

  const axisX = direction === "left" ? -1 : direction === "right" ? 1 : 0;
  const axisY = direction === "up" ? -1 : direction === "down" ? 1 : 0;

  const outX = axisX * eased * 1080;
  const outY = axisY * eased * 1920;
  const inX = -axisX * (1 - eased) * 1080;
  const inY = -axisY * (1 - eased) * 1920;

  const outScale = focalScaleMorph ? 1 + 0.12 * eased : 1;
  const inScale = focalScaleMorph ? 1.12 - 0.12 * eased : 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${outX.toFixed(1)}px, ${outY.toFixed(1)}px, 0) scale(${outScale.toFixed(4)})`,
          filter: blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
          opacity: 1 - eased,
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translate3d(${inX.toFixed(1)}px, ${inY.toFixed(1)}px, 0) scale(${inScale.toFixed(4)})`,
          filter: blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
          opacity: eased,
        }}
      >
        {incoming}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
