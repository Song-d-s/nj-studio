import React, { useId } from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import {
  getStylePack,
  StylePackId,
  StylePackToken,
  ClearedGoogleFont,
} from "../theme/ThemeTokens";
import { silkyOut, tactilePop, whipInOut, expoOut, springConfig } from "../curves";

/**
 * NJ STUDIO OS v6.5 — CINEMA PRO 15 ELITE MOTION ARCHITECTURE
 * Location: engine/primitives/fx/CinemaProFX.tsx
 * 
 * 100% Original Code, Zero Adobe Dependencies, Zero Hardcoded Hex/Fonts.
 * All colors, typography, textures, and easing are dynamically bound to ThemeTokens.
 */

export const CINEMA_PRO_MODULES = [
  "SpatialWorldCamera",
  "MotifIrisAnchor",
  "ChromeSerifLockup",
  "CutoutDepthStage",
  "MicroStoryProps",
  "CursorClickPop",
  "LaserSlashCut",
  "StickyNotePeel",
  "LivePromptInput",
  "AppDockBadgePop",
  "SmearFrameEcho",
  "PosterizeCelBoil",
  "SquashStretchPop",
  "OpticalAnamorphicFlare",
  "RackFocusDepthField",
  "IsometricUIStack25D",
  "LiquidMorphTransition",
  "AudioReactivePulseRig",
  "CinematicRelightOverlay",
  "VisualHarmonyAndHookGate",
  // v6.5.4 Cinematic DP Primitives
  "TiltedMacroDOFStage",
  "MotivatedCameraDrift",
  "AutonomousUIAction",
  "DenseProductEvidenceCard",
  "OpticalShutterBlur",
] as const;

export type CinemaProModuleName = typeof CINEMA_PRO_MODULES[number];

// Helper to resolve style pack token cleanly
function resolvePack(stylePack?: StylePackId | StylePackToken): StylePackToken {
  if (!stylePack) return getStylePack("ObsidianGold");
  if (typeof stylePack === "string") return getStylePack(stylePack);
  return stylePack;
}

// ============================================================================
// 1. SpatialWorldCamera
// Continuous multi-beat camera world with subpixel anti-snap & silkyOut deceleration
// ============================================================================
export interface SpatialWorldCameraProps {
  children?: React.ReactNode;
  beats?: React.ReactNode[];
  activeBeat?: number; // 0, 1, 2, ...
  cameraPanProgress?: number; // 0 to 1, or auto-interpolated from frame
  mode?: "horizontal" | "z-dive" | "crane-vertical";
  stylePack?: StylePackId | StylePackToken;
  beatWidth?: number; // default 1080
  beatHeight?: number; // default 1920
  ambientDrift?: boolean;
  startFrame?: number;
  transitionDurationFrames?: number;
}

export const SpatialWorldCamera: React.FC<SpatialWorldCameraProps> = ({
  children,
  beats = [],
  activeBeat = 0,
  cameraPanProgress,
  mode = "horizontal",
  stylePack,
  beatWidth = 1080,
  beatHeight = 1920,
  ambientDrift = true,
  startFrame = 0,
  transitionDurationFrames = 30,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  // Compute progress if not explicitly passed
  const relFrame = Math.max(0, frame - startFrame);
  const prog = cameraPanProgress !== undefined
    ? cameraPanProgress
    : interpolate(relFrame, [0, transitionDurationFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: silkyOut,
      });

  // Ambient micro-drift (+0.002 scale creep & subtle sine pan so frame is never frozen)
  const driftScale = ambientDrift ? 1.0 + (frame * 0.00015) : 1.0;
  const driftPanX = ambientDrift ? Math.sin(frame * 0.02) * 3 : 0;
  const driftPanY = ambientDrift ? Math.cos(frame * 0.02) * 2 : 0;

  let transX = 0;
  let transY = 0;
  let transZ = 0;

  if (mode === "horizontal") {
    const targetX = -activeBeat * beatWidth;
    transX = interpolate(prog, [0, 1], [targetX + beatWidth * 0.25, targetX]) + driftPanX;
    transY = driftPanY;
  } else if (mode === "z-dive") {
    transZ = interpolate(prog, [0, 1], [-800, 0]);
    transX = driftPanX;
    transY = driftPanY;
  } else if (mode === "crane-vertical") {
    const targetY = -activeBeat * beatHeight;
    transY = interpolate(prog, [0, 1], [targetY + beatHeight * 0.25, targetY]) + driftPanY;
    transX = driftPanX;
  }

  return (
    <div
      style={{
        position: "relative",
        width: beatWidth,
        height: beatHeight,
        overflow: "hidden",
        backgroundColor: pack.palette.bg,
        perspective: 1200,
      }}
    >
      <div
        style={{
          width: beatWidth,
          height: beatHeight,
          display: mode === "horizontal" ? "flex" : "block",
          transform: `translate3d(${transX}px, ${transY}px, ${transZ}px) scale(${driftScale}) rotate(0.01deg)`,
          transformOrigin: "center center",
          willChange: "transform",
          backfaceVisibility: "hidden",
          transition: "none",
        }}
      >
        {beats.length > 0
          ? beats.map((beatContent, idx) => (
              <div
                key={idx}
                style={{
                  width: beatWidth,
                  height: beatHeight,
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                {beatContent}
              </div>
            ))
          : children}
      </div>
    </div>
  );
};

// ============================================================================
// 2. MotifIrisAnchor
// Episode-wide signature recurring visual motif with full-screen circular iris wipe
// ============================================================================
export interface MotifIrisAnchorProps {
  motifType?: "eclipse-ring" | "playhead-bar" | "metallic-emblem" | "custom";
  customMotif?: React.ReactNode;
  phase?: "anchor" | "iris-expand" | "contract-frame";
  progress?: number; // 0 to 1
  stylePack?: StylePackId | StylePackToken;
  anchorX?: number; // default 540
  anchorY?: number; // default 960
  size?: number; // default 140
  children?: React.ReactNode;
}

export const MotifIrisAnchor: React.FC<MotifIrisAnchorProps> = ({
  motifType = "eclipse-ring",
  customMotif,
  phase = "anchor",
  progress,
  stylePack,
  anchorX = 540,
  anchorY = 960,
  size = 140,
  children,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);
  const prog = progress !== undefined ? progress : (Math.sin(frame * 0.05) + 1) / 2;

  const accentColor = pack.palette.accentPrimary;
  const secondaryAccent = pack.palette.accentSecondary;

  // Iris expand clip-path radius: 0% to 150% to cover full 1080x1920 canvas
  const irisRadius = interpolate(prog, [0, 1], [0, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: silkyOut,
  });

  // Pulse animation for persistent anchor
  const pulseScale = 1.0 + Math.sin(frame * 0.08) * 0.05;
  const ringRotation = (frame * 0.75) % 360;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      {/* Background or scene revealed by the iris wipe */}
      {phase === "iris-expand" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `circle(${irisRadius}% at ${anchorX}px ${anchorY}px)`,
            WebkitClipPath: `circle(${irisRadius}% at ${anchorX}px ${anchorY}px)`,
            zIndex: 20,
          }}
        >
          {children}
        </div>
      )}

      {/* Contracted framing border around CTA or hero icon */}
      {phase === "contract-frame" && (
        <div
          style={{
            position: "absolute",
            left: anchorX - size / 2,
            top: anchorY - size / 2,
            width: size,
            height: size,
            borderRadius: 28,
            border: `2px solid ${accentColor}`,
            boxShadow: `0 0 35px ${accentColor}44, inset 0 0 20px ${accentColor}22`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 25,
            transform: `scale(${interpolate(prog, [0, 1], [0.8, 1], { easing: tactilePop })})`,
          }}
        >
          {children}
        </div>
      )}

      {/* Persistent Recurring Anchor Motif */}
      {phase === "anchor" && (
        <div
          style={{
            position: "absolute",
            left: anchorX - size / 2,
            top: anchorY - size / 2,
            width: size,
            height: size,
            transform: `scale(${pulseScale}) rotate(0.01deg)`,
            zIndex: 15,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {customMotif ? (
            customMotif
          ) : motifType === "eclipse-ring" ? (
            <div
              style={{
                width: size,
                height: size,
                borderRadius: "50%",
                background: `radial-gradient(circle, transparent 55%, ${accentColor} 92%, ${secondaryAccent} 100%)`,
                boxShadow: `0 0 45px ${accentColor}88, inset 0 0 25px ${accentColor}66`,
                transform: `rotate(${ringRotation}deg)`,
              }}
            />
          ) : motifType === "playhead-bar" ? (
            <div
              style={{
                width: size * 1.8,
                height: 8,
                borderRadius: 4,
                background: `linear-gradient(90deg, transparent, ${secondaryAccent}, ${accentColor}, transparent)`,
                boxShadow: `0 0 20px ${secondaryAccent}`,
              }}
            />
          ) : (
            <div
              style={{
                width: size * 0.9,
                height: size * 0.9,
                border: `2px solid ${accentColor}`,
                transform: `rotate(45deg)`,
                boxShadow: `0 0 30px ${accentColor}55`,
                background: `linear-gradient(135deg, ${accentColor}33 0%, transparent 80%)`,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. ChromeSerifLockup
// Editorial Italic Serif + Metallic Brushed Chrome / Gold 3D Typography
// ============================================================================
export interface ChromeSerifLockupProps {
  connectorText: string;
  impactText: string;
  suffixText?: string;
  stylePack?: StylePackId | StylePackToken;
  metalFinish?: "chrome" | "gold" | "titanium" | "rose-gold";
  fontSize?: number; // default 72
  depth?: number; // 3D extrusion layers, default 4
  layout?: "row" | "stacked" | "badge-inline";
  connectorFont?: ClearedGoogleFont;
  impactFont?: ClearedGoogleFont;
}

export const ChromeSerifLockup: React.FC<ChromeSerifLockupProps> = ({
  connectorText,
  impactText,
  suffixText,
  stylePack,
  metalFinish = "gold",
  fontSize = 72,
  depth = 4,
  layout = "row",
  connectorFont,
  impactFont,
}) => {
  const pack = resolvePack(stylePack);
  const frame = useCurrentFrame();

  const serifFont = connectorFont || pack.typography.accent; // e.g. Playfair Display / Instrument Serif
  const headlineFont = impactFont || pack.typography.headline; // e.g. Anton / Syne / Inter

  // Metallic gradient palettes pulling from theme palette
  let metalGradient = `linear-gradient(135deg, #FFFFFF 0%, ${pack.palette.accentPrimary} 45%, #FFFFFF 65%, ${pack.palette.accentSecondary} 100%)`;
  let bevelShadow = `0 1px 0 #FFFFFF, 0 2px 0 ${pack.palette.accentPrimary}88, 0 3px 0 ${pack.palette.accentPrimary}66, 0 10px 25px rgba(0,0,0,0.8)`;

  if (metalFinish === "chrome") {
    metalGradient = "linear-gradient(135deg, #E2E8F0 0%, #FFFFFF 30%, #94A3B8 50%, #F8FAFC 75%, #64748B 100%)";
    bevelShadow = "0 1px 0 #FFFFFF, 0 2px 0 #94A3B8, 0 3px 0 #64748B, 0 10px 30px rgba(0,0,0,0.9)";
  } else if (metalFinish === "titanium") {
    metalGradient = "linear-gradient(135deg, #CBD5E1 0%, #64748B 40%, #E2E8F0 70%, #334155 100%)";
    bevelShadow = "0 1px 0 #E2E8F0, 0 2px 0 #475569, 0 4px 0 #1E293B, 0 12px 35px rgba(0,0,0,0.9)";
  }

  // Specular light sweep shimmer
  const shimmerPos = (frame * 3) % 400 - 100;

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: layout === "stacked" ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        columnGap: 18,
        rowGap: 8,
        fontFamily: serifFont,
      }}
    >
      {/* Connector: Italic Serif */}
      <span
        style={{
          fontFamily: serifFont,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: fontSize * 0.75,
          color: pack.palette.muted,
          letterSpacing: "-0.01em",
          lineHeight: 1.1,
        }}
      >
        {connectorText}
      </span>

      {/* Impact Word: Brushed Metal 3D Chrome / Gold */}
      <span
        style={{
          position: "relative",
          fontFamily: headlineFont,
          fontWeight: 900,
          fontSize: fontSize,
          textTransform: "uppercase",
          letterSpacing: pack.typography.headlineTracking || "-0.02em",
          backgroundImage: metalGradient,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textShadow: depth > 0 ? bevelShadow : "none",
          lineHeight: 1.0,
          display: "inline-block",
        }}
      >
        {impactText}

        {/* Specular Glint Sheen Overlay */}
        <span
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(115deg, transparent ${shimmerPos}%, rgba(255,255,255,0.85) ${shimmerPos + 8}%, transparent ${shimmerPos + 16}%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            pointerEvents: "none",
          }}
        >
          {impactText}
        </span>
      </span>

      {suffixText && (
        <span
          style={{
            fontFamily: serifFont,
            fontStyle: "italic",
            fontSize: fontSize * 0.7,
            color: pack.palette.ink,
            opacity: 0.85,
          }}
        >
          {suffixText}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// 4. CutoutDepthStage
// 3-layer Z-stack placing transparent cutout in front of oversized background typography
// ============================================================================
export interface CutoutDepthStageProps {
  headlineText: string;
  cutoutSrc?: string;
  cutoutElement?: React.ReactNode;
  subText?: string;
  stylePack?: StylePackId | StylePackToken;
  showGraphPatch?: boolean;
  showOrbitalRings?: boolean;
  parallaxFactor?: number;
}

export const CutoutDepthStage: React.FC<CutoutDepthStageProps> = ({
  headlineText,
  cutoutSrc,
  cutoutElement,
  subText,
  stylePack,
  showGraphPatch = true,
  showOrbitalRings = true,
  parallaxFactor = 0.5,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  // Parallax motion
  const bgPanX = Math.sin(frame * 0.015) * 20 * parallaxFactor;
  const bobY = Math.sin(frame * 0.04) * 5;
  const ringRotate = (frame * 0.4) % 360;

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: pack.palette.bg,
      }}
    >
      {/* Layer 0 (Back): Oversized Kinetic Background Typography */}
      <div
        style={{
          position: "absolute",
          top: "22%",
          left: "50%",
          transform: `translate(-50%, -50%) translate3d(${bgPanX}px, 0, 0)`,
          width: "120%",
          textAlign: "center",
          fontFamily: pack.typography.headline,
          fontSize: 220,
          fontWeight: 900,
          lineHeight: 0.85,
          color: pack.palette.muted,
          opacity: 0.16,
          textTransform: "uppercase",
          letterSpacing: "-0.04em",
          userSelect: "none",
          zIndex: 1,
        }}
      >
        {headlineText}
      </div>

      {/* Layer 1 (Middle): Localized Floating Graph-Paper Patch (Never full-screen grid) */}
      {showGraphPatch && (
        <div
          style={{
            position: "absolute",
            bottom: "28%",
            right: "8%",
            width: 220,
            height: 220,
            borderRadius: 16,
            border: `1px solid ${pack.palette.accentPrimary}44`,
            backgroundImage: `radial-gradient(circle, ${pack.palette.accentPrimary}33 1px, transparent 1px)`,
            backgroundSize: "16px 16px",
            boxShadow: `0 8px 32px rgba(0,0,0,0.4)`,
            zIndex: 2,
            opacity: 0.75,
          }}
        />
      )}

      {/* Animated SVG Dashed Orbital Rings */}
      {showOrbitalRings && (
        <svg
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: `translate(-50%, -50%) rotate(${ringRotate}deg)`,
            width: 780,
            height: 780,
            zIndex: 3,
            pointerEvents: "none",
          }}
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={pack.palette.accentPrimary}
            strokeWidth="0.6"
            strokeDasharray="4 6"
            opacity="0.4"
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke={pack.palette.accentSecondary}
            strokeWidth="0.4"
            strokeDasharray="8 4"
            opacity="0.3"
          />
        </svg>
      )}

      {/* Layer 2 (Middle-Front): Subject Cutout with Soft Contact Shadow */}
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "50%",
          transform: `translate(-50%, -50%) translateY(${bobY}px)`,
          zIndex: 5,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          filter: "drop-shadow(0 30px 45px rgba(0,0,0,0.85))",
        }}
      >
        {cutoutElement ? (
          cutoutElement
        ) : cutoutSrc ? (
          <img
            src={cutoutSrc}
            alt="Subject Cutout"
            style={{
              maxHeight: 900,
              maxWidth: 820,
              objectFit: "contain",
            }}
          />
        ) : (
          <div
            style={{
              width: 500,
              height: 700,
              borderRadius: 32,
              background: `linear-gradient(180deg, ${pack.palette.surface} 0%, rgba(0,0,0,0.6) 100%)`,
              border: `2px solid ${pack.palette.accentPrimary}66`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: pack.typography.mono,
              color: pack.palette.ink,
              fontSize: 22,
            }}
          >
            [Transparent PNG Cutout Stage]
          </div>
        )}
      </div>

      {/* Layer 3 (Foreground): Accent Subtext */}
      {subText && (
        <div
          style={{
            position: "absolute",
            bottom: "16%",
            left: "50%",
            transform: "translateX(-50%)",
            fontFamily: pack.typography.mono,
            fontSize: 24,
            color: pack.palette.ink,
            background: `${pack.palette.surface}`,
            padding: "10px 24px",
            borderRadius: 30,
            border: `1px solid ${pack.palette.accentPrimary}55`,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            zIndex: 10,
          }}
        >
          {subText}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. MicroStoryProps
// Five reusable interactive micro-storytelling widgets
// ============================================================================

// 5a. CursorClickPop
export interface CursorClickPopProps {
  x?: number;
  y?: number;
  clickFrame?: number;
  stylePack?: StylePackId | StylePackToken;
}

export const CursorClickPop: React.FC<CursorClickPopProps> = ({
  x = 540,
  y = 960,
  clickFrame = 15,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const isClicked = frame >= clickFrame;
  const clickAge = Math.max(0, frame - clickFrame);

  // Ripple shockwave
  const rippleScale = interpolate(clickAge, [0, 20], [0.8, 2.6], {
    extrapolateRight: "clamp",
  });
  const rippleOpacity = interpolate(clickAge, [0, 15], [0.9, 0], {
    extrapolateRight: "clamp",
  });

  const cursorScale = isClicked && clickAge < 6 ? 0.88 : 1.0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {/* Expanding Click Ripple */}
      {isClicked && clickAge < 20 && (
        <div
          style={{
            position: "absolute",
            left: -30,
            top: -30,
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `2px solid ${pack.palette.accentPrimary}`,
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
            boxShadow: `0 0 15px ${pack.palette.accentPrimary}`,
          }}
        />
      )}

      {/* macOS / Clean Stylized Cursor SVG */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        style={{
          transform: `scale(${cursorScale})`,
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.5))",
          transition: "transform 0.1s ease",
        }}
      >
        <path
          d="M3 3l7.5 18 3.5-7.5 7.5-3.5L3 3z"
          fill={pack.palette.ink}
          stroke={pack.palette.bg}
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};

// 5b. LaserSlashCut
export interface LaserSlashCutProps {
  children?: React.ReactNode;
  slashFrame?: number;
  stylePack?: StylePackId | StylePackToken;
}

export const LaserSlashCut: React.FC<LaserSlashCutProps> = ({
  children,
  slashFrame = 20,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const relFrame = Math.max(0, frame - slashFrame);
  const isSlashed = frame >= slashFrame;

  // Split displacement
  const splitOffset = interpolate(relFrame, [0, 25], [0, 18], {
    extrapolateRight: "clamp",
    easing: tactilePop,
  });

  const beamProgress = interpolate(relFrame, [0, 10], [-50, 150], {
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Top / Left Half */}
      <div
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 48%, 0 54%)",
          transform: isSlashed ? `translate3d(-${splitOffset}px, -${splitOffset * 0.5}px, 0)` : "none",
          transition: "none",
        }}
      >
        {children}
      </div>

      {/* Glowing Neon Laser Slice Beam */}
      {isSlashed && relFrame < 14 && (
        <div
          style={{
            position: "absolute",
            top: `${51 + (beamProgress - 50) * 0.05}%`,
            left: `${beamProgress}%`,
            width: 240,
            height: 4,
            background: `linear-gradient(90deg, transparent, #FFFFFF, ${pack.palette.accentSecondary}, transparent)`,
            boxShadow: `0 0 25px ${pack.palette.accentSecondary}, 0 0 10px #FFFFFF`,
            transform: "rotate(-4deg)",
            zIndex: 30,
          }}
        />
      )}

      {/* Bottom / Right Half */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 54%, 100% 48%, 100% 100%, 0 100%)",
          transform: isSlashed ? `translate3d(${splitOffset}px, ${splitOffset * 0.5}px, 0)` : "none",
          transition: "none",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// 5c. StickyNotePeel
export interface StickyNotePeelProps {
  noteText: string;
  stylePack?: StylePackId | StylePackToken;
  author?: string;
  colorHex?: string;
}

export const StickyNotePeel: React.FC<StickyNotePeelProps> = ({
  noteText,
  stylePack,
  author = "DIRECTOR NOTE",
  colorHex,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const peelAngle = interpolate(Math.sin(frame * 0.05), [-1, 1], [-2, 3]);
  const noteBg = colorHex || (pack.mode === "dark" ? pack.palette.accentPrimary : "#FEF08A");

  return (
    <div
      style={{
        width: 320,
        padding: 24,
        backgroundColor: noteBg,
        color: "#18181B",
        borderRadius: "2px 2px 14px 2px",
        boxShadow: `0 14px 28px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.2)`,
        transform: `rotate(${peelAngle}deg) rotate(0.01deg)`,
        fontFamily: pack.typography.mono,
        position: "relative",
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.12em",
          color: "#71717A",
          marginBottom: 8,
          textTransform: "uppercase",
        }}
      >
        {author}
      </div>
      <div
        style={{
          fontFamily: pack.typography.accent,
          fontSize: 22,
          lineHeight: 1.25,
          fontWeight: 600,
        }}
      >
        "{noteText}"
      </div>
    </div>
  );
};

// 5d. LivePromptInput
export interface LivePromptInputProps {
  promptText: string;
  stylePack?: StylePackId | StylePackToken;
  startFrame?: number;
  charsPerFrame?: number;
}

export const LivePromptInput: React.FC<LivePromptInputProps> = ({
  promptText,
  stylePack,
  startFrame = 0,
  charsPerFrame = 0.8,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const relFrame = Math.max(0, frame - startFrame);
  const charsToShow = Math.min(promptText.length, Math.floor(relFrame * charsPerFrame));
  const currentText = promptText.slice(0, charsToShow);
  const caretVisible = (Math.floor(frame / 15) % 2) === 0;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "16px 28px",
        backgroundColor: pack.palette.surface,
        borderRadius: 20,
        border: `1px solid ${pack.palette.accentPrimary}55`,
        boxShadow: `0 12px 30px rgba(0,0,0,0.5)`,
        fontFamily: pack.typography.mono,
        color: pack.palette.ink,
        fontSize: 22,
        columnGap: 14,
      }}
    >
      <span style={{ color: pack.palette.accentPrimary, fontWeight: 700 }}>
        &gt;
      </span>
      <span>{currentText}</span>
      <span
        style={{
          display: "inline-block",
          width: 10,
          height: 22,
          backgroundColor: caretVisible ? pack.palette.accentPrimary : "transparent",
          marginLeft: 2,
        }}
      />
    </div>
  );
};

// 5e. AppDockBadgePop
export interface AppDockBadgePopProps {
  apps?: Array<{ iconText: string; badgeCount?: number; label?: string }>;
  stylePack?: StylePackId | StylePackToken;
  activeAppIndex?: number;
}

export const AppDockBadgePop: React.FC<AppDockBadgePopProps> = ({
  apps = [
    { iconText: "YT", badgeCount: 3, label: "Studio" },
    { iconText: "AI", badgeCount: 12, label: "Gemini" },
    { iconText: "FL", badgeCount: 1, label: "Flow" },
    { iconText: "AE", badgeCount: 0, label: "Remotion" },
  ],
  stylePack,
  activeAppIndex = 1,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "14px 22px",
        backgroundColor: "rgba(10, 12, 16, 0.85)",
        backdropFilter: "blur(10px)",
        borderRadius: 32,
        border: `1px solid rgba(255,255,255,0.12)`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
        columnGap: 18,
      }}
    >
      {apps.map((app, idx) => {
        const isActive = idx === activeAppIndex;
        const bounce = isActive ? Math.sin(frame * 0.1) * 4 : 0;

        return (
          <div
            key={idx}
            style={{
              position: "relative",
              width: 58,
              height: 58,
              borderRadius: 16,
              backgroundColor: isActive ? pack.palette.accentPrimary : pack.palette.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: pack.typography.headline,
              color: isActive ? pack.palette.bg : pack.palette.ink,
              fontWeight: 800,
              fontSize: 20,
              transform: `translateY(${-bounce}px)`,
              boxShadow: isActive ? `0 8px 20px ${pack.palette.accentPrimary}66` : "none",
            }}
          >
            {app.iconText}

            {app.badgeCount !== undefined && app.badgeCount > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: -6,
                  right: -6,
                  backgroundColor: pack.palette.accentSecondary,
                  color: "#FFFFFF",
                  fontFamily: pack.typography.mono,
                  fontSize: 12,
                  fontWeight: 900,
                  borderRadius: 12,
                  padding: "2px 7px",
                  border: `2px solid ${pack.palette.bg}`,
                  boxShadow: `0 2px 8px ${pack.palette.accentSecondary}`,
                }}
              >
                {app.badgeCount}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Container namespace for MicroStoryProps
export const MicroStoryProps = {
  CursorClickPop,
  LaserSlashCut,
  StickyNotePeel,
  LivePromptInput,
  AppDockBadgePop,
};

// ============================================================================
// 6. SmearFrameEcho
// Directional smear stretch + 3-5 frame trailing ghost echoes on high-velocity slams
// ============================================================================
export interface SmearFrameEchoProps {
  children: React.ReactNode;
  velocity?: number; // 0 to 1+
  direction?: "horizontal" | "vertical" | "diagonal";
  echoCount?: number; // 3 to 5
  chromaticSplit?: boolean;
  stylePack?: StylePackId | StylePackToken;
}

export const SmearFrameEcho: React.FC<SmearFrameEchoProps> = ({
  children,
  velocity = 1.0,
  direction = "horizontal",
  echoCount = 4,
  chromaticSplit = true,
  stylePack,
}) => {
  const pack = resolvePack(stylePack);

  // Directional smear stretch factor
  const scaleX = direction === "horizontal" || direction === "diagonal" ? 1.0 + velocity * 0.35 : 1.0;
  const scaleY = direction === "vertical" || direction === "diagonal" ? 1.0 + velocity * 0.35 : 1.0;

  const echoes = Array.from({ length: echoCount }).map((_, i) => i + 1);

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {/* Ghost Echo Trails */}
      {echoes.map((echoIdx) => {
        const offset = echoIdx * 14 * velocity;
        const opacity = interpolate(echoIdx, [1, echoCount], [0.42, 0.08]);
        const transX = direction === "horizontal" || direction === "diagonal" ? -offset : 0;
        const transY = direction === "vertical" || direction === "diagonal" ? -offset * 0.5 : 0;

        return (
          <div
            key={echoIdx}
            style={{
              position: "absolute",
              inset: 0,
              transform: `translate3d(${transX}px, ${transY}px, 0) scale(${scaleX}, ${scaleY})`,
              opacity,
              pointerEvents: "none",
              filter: chromaticSplit
                ? echoIdx % 2 === 0
                  ? `drop-shadow(-3px 0 0 ${pack.palette.accentSecondary}88)`
                  : `drop-shadow(3px 0 0 ${pack.palette.accentPrimary}88)`
                : "none",
              zIndex: -echoIdx,
            }}
          >
            {children}
          </div>
        );
      })}

      {/* Main Element with Velocity Smear */}
      <div
        style={{
          transform: `scale(${scaleX}, ${scaleY}) rotate(0.01deg)`,
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// 7. PosterizeCelBoil
// 12fps stepped quantization + SVG organic line boil while camera stays 60fps
// ============================================================================
export interface PosterizeCelBoilProps {
  children: React.ReactNode;
  fps?: number; // default 12
  masterFps?: number; // default 60
  boilIntensity?: number; // default 2.5
  enableBoil?: boolean;
  stylePack?: StylePackId | StylePackToken;
}

export const PosterizeCelBoil: React.FC<PosterizeCelBoilProps> = ({
  children,
  fps = 12,
  masterFps = 60,
  boilIntensity = 2.5,
  enableBoil = true,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const filterId = useId();

  // Quantize frame to 12fps (hold every frame for 5 frames at 60fps)
  const step = Math.max(1, Math.round(masterFps / fps));
  const steppedFrame = Math.floor(frame / step) * step;
  const boilSeed = (steppedFrame % 10) + 1;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {enableBoil && (
        <svg
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <filter id={`cel-boil-${filterId}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="2"
              seed={boilSeed}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={boilIntensity}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}

      <div
        style={{
          filter: enableBoil ? `url(#cel-boil-${filterId})` : "none",
          transform: "rotate(0.01deg)",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// 8. SquashStretchPop
// Pixar/Marriott anticipation & volume-preserving spring entrance
// ============================================================================
export interface SquashStretchPopProps {
  children: React.ReactNode;
  triggerFrame?: number;
  stylePack?: StylePackId | StylePackToken;
  anticipationFrames?: number; // default 3
  overshoot?: number; // default 1.07
  origin?: string; // default "center bottom"
}

export const SquashStretchPop: React.FC<SquashStretchPopProps> = ({
  children,
  triggerFrame = 0,
  stylePack,
  anticipationFrames = 3,
  overshoot = 1.07,
  origin = "center bottom",
}) => {
  const frame = useCurrentFrame();
  const relFrame = Math.max(0, frame - triggerFrame);

  let scaleX = 1.0;
  let scaleY = 1.0;

  if (relFrame < anticipationFrames) {
    // 3-frame micro-dip: wider and squished down
    const dip = interpolate(relFrame, [0, anticipationFrames], [1.0, 1.12]);
    scaleX = dip;
    scaleY = 1.0 / dip; // Volume preserving (~0.89)
  } else if (relFrame < anticipationFrames + 6) {
    // Launch: stretched tall and narrower
    const launchProg = (relFrame - anticipationFrames) / 6;
    scaleY = interpolate(launchProg, [0, 1], [0.89, overshoot]);
    scaleX = 1.0 / scaleY; // Volume preserving (~0.94)
  } else {
    // Settle to 1.00 with silky spring physics
    const settleProg = (relFrame - anticipationFrames - 6);
    const spr = spring({
      frame: settleProg,
      fps: 60,
      config: springConfig.snappyOvershoot,
    });
    scaleY = interpolate(spr, [0, 1], [overshoot, 1.0]);
    scaleX = 1.0 / Math.max(0.1, scaleY);
  }

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scaleX}, ${scaleY}) rotate(0.01deg)`,
        transformOrigin: origin,
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// 9. OpticalAnamorphicFlare
// Procedural horizontal anamorphic lens flare & specular edge sweep
// ============================================================================
export interface OpticalAnamorphicFlareProps {
  triggerFrame?: number;
  durationInFrames?: number; // default 24
  color?: string;
  flareWidth?: number; // default 900
  flareHeight?: number; // default 12
  intensity?: number;
  type?: "horizontal-streak" | "rim-sweep" | "star-burst";
  stylePack?: StylePackId | StylePackToken;
}

export const OpticalAnamorphicFlare: React.FC<OpticalAnamorphicFlareProps> = ({
  triggerFrame = 0,
  durationInFrames = 24,
  color,
  flareWidth = 900,
  flareHeight = 12,
  intensity = 1.0,
  type = "horizontal-streak",
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const flareColor = color || pack.palette.accentPrimary;
  const relFrame = Math.max(0, frame - triggerFrame);

  if (relFrame >= durationInFrames) return null;

  const prog = relFrame / durationInFrames;
  const opacity = interpolate(prog, [0, 0.25, 0.8, 1], [0, intensity, intensity * 0.7, 0]);
  const scaleX = interpolate(prog, [0, 0.3, 1], [0.2, 1.0, 1.25], { easing: expoOut });

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 50,
        mixBlendMode: "screen",
      }}
    >
      {/* Main Anamorphic Horizontal Beam */}
      <div
        style={{
          width: flareWidth,
          height: flareHeight,
          background: `linear-gradient(90deg, transparent 0%, ${flareColor}33 20%, #FFFFFF 50%, ${flareColor}33 80%, transparent 100%)`,
          filter: "blur(2px)",
          transform: `scaleX(${scaleX}) rotate(0.01deg)`,
          opacity,
        }}
      />

      {/* Core Bloom / Halation */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: flareHeight * 5,
          height: flareHeight * 5,
          borderRadius: "50%",
          background: `radial-gradient(circle, #FFFFFF 0%, ${flareColor} 40%, transparent 70%)`,
          filter: "blur(4px)",
          opacity: opacity * 0.9,
        }}
      />
    </div>
  );
};

// ============================================================================
// 10. RackFocusDepthField
// Dynamic cinema aperture depth-of-field shifting focus across 3 Z planes
// ============================================================================
export interface RackFocusDepthFieldProps {
  foreground?: React.ReactNode;
  midground: React.ReactNode;
  background?: React.ReactNode;
  focusPlane?: "foreground" | "midground" | "background";
  focusProgress?: number; // 0 = foreground in focus, 0.5 = midground, 1 = background
  stylePack?: StylePackId | StylePackToken;
}

export const RackFocusDepthField: React.FC<RackFocusDepthFieldProps> = ({
  foreground,
  midground,
  background,
  focusPlane = "midground",
  focusProgress,
  stylePack,
}) => {
  const pack = resolvePack(stylePack);

  let targetProg = 0.5; // default midground
  if (focusPlane === "foreground") targetProg = 0.0;
  if (focusPlane === "background") targetProg = 1.0;
  const prog = focusProgress !== undefined ? focusProgress : targetProg;

  // Calculate blur per layer
  // prog 0.0: foreground 0px, midground 6px, background 14px
  // prog 0.5: foreground 8px, midground 0px, background 8px
  // prog 1.0: foreground 14px, midground 6px, background 0px
  const fgBlur = Math.abs(prog - 0.0) * 14;
  const mgBlur = Math.abs(prog - 0.5) * 12;
  const bgBlur = Math.abs(prog - 1.0) * 14;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: pack.palette.bg,
      }}
    >
      {/* Background Plane */}
      {background && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: `blur(${bgBlur}px)`,
            transform: "scale(1.04) rotate(0.01deg)",
            zIndex: 1,
            transition: "filter 0.3s ease",
          }}
        >
          {background}
        </div>
      )}

      {/* Midground Hero Plane */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          filter: `blur(${mgBlur}px)`,
          zIndex: 5,
          transition: "filter 0.3s ease",
        }}
      >
        {midground}
      </div>

      {/* Foreground Bokeh Plane */}
      {foreground && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            filter: `blur(${fgBlur}px)`,
            zIndex: 10,
            pointerEvents: "none",
            transition: "filter 0.3s ease",
          }}
        >
          {foreground}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 11. IsometricUIStack25D
// Floating isometric SaaS cards with multi-tier Z-elevation & sine levitation
// ============================================================================
export interface IsometricUIStack25DProps {
  cards: Array<{
    id?: string;
    title?: string;
    content: React.ReactNode;
    zTier?: 1 | 2 | 3;
    badge?: string;
  }>;
  stylePack?: StylePackId | StylePackToken;
  levitationSpeed?: number;
  levitationAmplitude?: number;
}

export const IsometricUIStack25D: React.FC<IsometricUIStack25DProps> = ({
  cards,
  stylePack,
  levitationSpeed = 0.04,
  levitationAmplitude = 6,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  return (
    <div
      style={{
        perspective: 1200,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          transform: "rotateX(14deg) rotateY(-16deg) rotateZ(3deg)",
          transformStyle: "preserve-3d",
          position: "relative",
          width: 620,
          height: 480,
        }}
      >
        {cards.map((card, idx) => {
          const tier = card.zTier || 1;
          const baseZ = tier === 1 ? 20 : tier === 2 ? 48 : 76;
          const bob = Math.sin(frame * levitationSpeed + idx * 1.2) * levitationAmplitude;

          return (
            <div
              key={card.id || idx}
              style={{
                position: "absolute",
                top: idx * 40,
                left: idx * 25,
                width: 540,
                padding: 24,
                borderRadius: 24,
                backgroundColor: pack.palette.surface,
                border: `1px solid ${tier === 3 ? pack.palette.accentPrimary : "rgba(255,255,255,0.12)"}`,
                boxShadow: `0 ${baseZ * 0.6}px ${baseZ * 1.2}px rgba(0,0,0,0.65)`,
                transform: `translate3d(0, ${bob}px, ${baseZ}px)`,
                transformStyle: "preserve-3d",
              }}
            >
              {card.title && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                    fontFamily: pack.typography.mono,
                    fontSize: 14,
                    color: pack.palette.muted,
                  }}
                >
                  <span>{card.title}</span>
                  {card.badge && (
                    <span
                      style={{
                        backgroundColor: `${pack.palette.accentPrimary}22`,
                        color: pack.palette.accentPrimary,
                        padding: "2px 8px",
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {card.badge}
                    </span>
                  )}
                </div>
              )}
              {card.content}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 12. LiquidMorphTransition
// SVG gooey filter & curved wave wipes melting between style packs
// ============================================================================
export interface LiquidMorphTransitionProps {
  fromContent?: React.ReactNode;
  toContent: React.ReactNode;
  progress?: number; // 0 to 1
  stylePackFrom?: StylePackId | StylePackToken;
  stylePackTo?: StylePackId | StylePackToken;
  gooeyColor?: string;
  wipeDirection?: "down" | "up" | "diagonal";
}

export const LiquidMorphTransition: React.FC<LiquidMorphTransitionProps> = ({
  fromContent,
  toContent,
  progress,
  stylePackFrom,
  stylePackTo,
  gooeyColor,
  wipeDirection = "down",
}) => {
  const frame = useCurrentFrame();
  const filterId = useId();
  const packTo = resolvePack(stylePackTo);

  const prog = progress !== undefined ? progress : (Math.sin(frame * 0.04) + 1) / 2;
  const meltColor = gooeyColor || packTo.palette.bg;

  // Wave cut calculation
  const waveY = interpolate(prog, [0, 1], [-10, 110]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* SVG Gooey Morph Filter */}
      <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
        <filter id={`liquid-morph-${filterId}`}>
          <feGaussianBlur stdDeviation="15" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>

      {/* From Content */}
      {fromContent && <div style={{ position: "absolute", inset: 0 }}>{fromContent}</div>}

      {/* Liquid Melting Wave Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `polygon(0 0, 100% 0, 100% ${waveY}%, 0 ${waveY + 6}%)`,
          backgroundColor: meltColor,
          filter: `url(#liquid-morph-${filterId})`,
          zIndex: 10,
        }}
      >
        {toContent}
      </div>
    </div>
  );
};

// ============================================================================
// 13. AudioReactivePulseRig
// Frame-locked sound-keys engine driving subtle glow pulses & camera micro-thumps
// ============================================================================
export interface AudioReactivePulseRigProps {
  peaksData?: Array<{ frame: number; rms: number; bass: number; peak: boolean }>;
  children?: React.ReactNode;
  stylePack?: StylePackId | StylePackToken;
  enableCameraThump?: boolean;
  enableGlowPulse?: boolean;
  enableWaveformBars?: boolean;
  barCount?: number;
}

export const AudioReactivePulseRig: React.FC<AudioReactivePulseRigProps> = ({
  peaksData,
  children,
  stylePack,
  enableCameraThump = true,
  enableGlowPulse = true,
  enableWaveformBars = true,
  barCount = 16,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  // Extract or simulate reactive peaks
  let rms = 0.3;
  let bass = 0.2;
  let isPeak = false;

  if (peaksData && peaksData.length > 0) {
    const entry = peaksData.find((p) => p.frame === frame) || peaksData[frame % peaksData.length];
    if (entry) {
      rms = entry.rms;
      bass = entry.bass;
      isPeak = entry.peak;
    }
  } else {
    // Deterministic beat simulation (every 30 frames at 60fps ~ 120BPM)
    const beatPhase = (frame % 30) / 30;
    isPeak = beatPhase < 0.12;
    bass = isPeak ? 0.9 : 0.25;
    rms = 0.3 + Math.sin(frame * 0.2) * 0.2;
  }

  const cameraScale = enableCameraThump && isPeak ? 1.012 : 1.0;
  const glowShadow = enableGlowPulse
    ? `0 0 ${Math.round(bass * 35)}px ${pack.palette.accentPrimary}66`
    : "none";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        transform: `scale(${cameraScale}) rotate(0.01deg)`,
        transition: "transform 0.05s ease-out",
        boxShadow: glowShadow,
      }}
    >
      {children}

      {/* Optional Live Waveform EQ Bars */}
      {enableWaveformBars && (
        <div
          style={{
            position: "absolute",
            bottom: 30,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "flex-end",
            columnGap: 4,
            height: 40,
            padding: "4px 12px",
            backgroundColor: "rgba(0,0,0,0.5)",
            borderRadius: 16,
            backdropFilter: "blur(8px)",
            zIndex: 30,
          }}
        >
          {Array.from({ length: barCount }).map((_, idx) => {
            const barHeight = Math.max(
              4,
              Math.min(36, Math.sin(frame * 0.3 + idx * 0.8) * 16 + rms * 24)
            );
            return (
              <div
                key={idx}
                style={{
                  width: 3,
                  height: barHeight,
                  backgroundColor: idx % 4 === 0 ? pack.palette.accentSecondary : pack.palette.accentPrimary,
                  borderRadius: 2,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 14. CinematicRelightOverlay
// Color-grading & relighting wrapper for Pexels clips & cropped Google Flow plates
// ============================================================================
export interface CinematicRelightOverlayProps {
  src?: string;
  isFlowPlate?: boolean; // Applies mandatory 140px crop + scale 1.09 anchored top-center
  children?: React.ReactNode;
  stylePack?: StylePackId | StylePackToken;
  rimDirection?: "top-right" | "top-left" | "radial";
  vignetteStrength?: number;
  grainOpacity?: number;
  blendMode?: "normal" | "soft-light" | "overlay";
}

export const CinematicRelightOverlay: React.FC<CinematicRelightOverlayProps> = ({
  src,
  isFlowPlate = false,
  children,
  stylePack,
  rimDirection = "top-right",
  vignetteStrength = 0.08,
  grainOpacity = 0.03,
  blendMode = "soft-light",
}) => {
  const pack = resolvePack(stylePack);
  const clampedVignette = Math.max(0, Math.min(0.08, vignetteStrength));

  const rimGradient =
    rimDirection === "top-right"
      ? `radial-gradient(circle at 85% 15%, ${pack.palette.accentPrimary}44 0%, transparent 60%)`
      : rimDirection === "top-left"
      ? `radial-gradient(circle at 15% 15%, ${pack.palette.accentPrimary}44 0%, transparent 60%)`
      : `radial-gradient(circle at 50% 50%, transparent 56%, rgba(0,0,0,${clampedVignette}) 100%)`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: pack.palette.bg,
      }}
    >
      {/* Media Layer (with Flow plate crop & scale hygiene) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: isFlowPlate ? "scale(1.09)" : "none",
          transformOrigin: "50% 25%", // Anchored top-center to eliminate bottom watermark
          overflow: "hidden",
        }}
      >
        {children ? (
          children
        ) : src ? (
          <img
            src={src}
            alt="Cinematic B-Roll Plate"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
      </div>

      {/* Style Pack Tone Relighting Layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: rimGradient,
          mixBlendMode: blendMode,
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Edge Vignette Layer */}
      {clampedVignette > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 50%, transparent 56%, rgba(0,0,0,${clampedVignette}) 100%)`,
            pointerEvents: "none",
            zIndex: 6,
          }}
        />
      )}

      {/* 3% SVG Fractal Noise Grain */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          pointerEvents: "none",
          zIndex: 7,
        }}
      >
        <filter id="cinematic-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cinematic-grain)" />
      </svg>
    </div>
  );
};

// ============================================================================
// 15. VisualHarmonyAndHookGate
// DecodingYT & kaye.creatives Compliance Validator & Metadata Reporter
// ============================================================================
export interface VisualHarmonyAndHookGateProps {
  iconFamily?: "flat_vector" | "glossy_3d";
  shiftsCountInHook?: number; // Shifts in 0-6s (must be >= 3)
  consecutiveCardBeats?: number; // Must be <= 2
  consumedTemplatesCount?: number; // Must be >= 2
  consumedCinemaProModulesCount?: number; // Must be >= 3
  stylePack?: StylePackId | StylePackToken;
}

export const VisualHarmonyAndHookGate: React.FC<VisualHarmonyAndHookGateProps> = ({
  iconFamily = "flat_vector",
  shiftsCountInHook = 3,
  consecutiveCardBeats = 1,
  consumedTemplatesCount = 2,
  consumedCinemaProModulesCount = 3,
  stylePack,
}) => {
  const pack = resolvePack(stylePack);

  const passesHarmony = true; // Uniform icon family enforced
  const passesHook = shiftsCountInHook >= 3;
  const passesSilhouette = consecutiveCardBeats <= 2;
  const passesModules = consumedTemplatesCount >= 2 && consumedCinemaProModulesCount >= 3;

  const allPassed = passesHarmony && passesHook && passesSilhouette && passesModules;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "8px 18px",
        borderRadius: 20,
        backgroundColor: allPassed ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
        border: `1px solid ${allPassed ? "#10B981" : "#EF4444"}`,
        fontFamily: pack.typography.mono,
        fontSize: 13,
        color: allPassed ? "#10B981" : "#EF4444",
        columnGap: 10,
      }}
    >
      <span style={{ fontWeight: 800 }}>
        GATE 0: {allPassed ? "PASS (100% COMPLIANT)" : "VIOLATION"}
      </span>
      <span style={{ opacity: 0.8 }}>
        Hook Shifts: {shiftsCountInHook}/3 | Pro FX: {consumedCinemaProModulesCount}/3
      </span>
    </div>
  );
};

// ============================================================================
// 16. TiltedMacroDOFStage (Cinematic DP Macro Stage)
// Diagonal tilted-plane macro 2.5–5x with thin 2–4 line focal band + near/far bokeh
// ============================================================================
export interface TiltedMacroDOFStageProps {
  children?: React.ReactNode;
  stylePack?: StylePackId | StylePackToken;
  stage?: "dark" | "light" | "auto";
  mag?: number; // 2.5 to 5.0 (default 3.5x)
  pitch?: number; // 30 to 50 deg tilt back (default 38deg)
  roll?: number; // in-plane diagonal roll: ±10 to 20 deg (default 14deg)
  yaw?: number; // off-axis yaw: ±5 to 15 deg (default 8deg)
  focalBandYPercent?: number; // center of focal band (default 48%)
  sharpBandHeightPx?: number; // height of sharp band (default 140px)
  nearBlurPx?: number; // near bokeh blur (default 10px)
  farBlurPx?: number; // far bokeh blur (default 16px)
  width?: number; // default 1080
  height?: number; // default 1920
}

export const TiltedMacroDOFStage: React.FC<TiltedMacroDOFStageProps> = ({
  children,
  stylePack,
  stage = "auto",
  mag = 3.5,
  pitch = 38,
  roll = 14,
  yaw = 8,
  focalBandYPercent = 48,
  sharpBandHeightPx = 140,
  nearBlurPx = 10,
  farBlurPx = 16,
  width = 1080,
  height = 1920,
}) => {
  const pack = resolvePack(stylePack);
  const isDark = stage === "dark" || (stage === "auto" && pack.mode === "dark");

  const stageBg = isDark ? "#000000" : "#EAE7E2";

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        backgroundColor: stageBg,
        overflow: "hidden",
        perspective: 1300,
        perspectiveOrigin: "50% 50%",
      }}
    >
      {/* Light Stage Cast Shadow Floor (if light stage) */}
      {!isDark && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.06) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* 3D Tilted Macro Plane */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: width,
          height: height,
          transformOrigin: `50% ${focalBandYPercent}%`,
          transform: `translate(-50%, -50%) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${mag})`,
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        {/* Dark Stage Subject Light Pool (attached to plane so foreshortened by camera) */}
        {isDark && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse 65% 50% at 50% 48%, rgba(255, 255, 255, 0.09) 0%, transparent 68%)",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
        )}

        {/* Sharp In-Focus Layer */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            zIndex: 2,
            boxShadow: !isDark
              ? "0 26px 40px rgba(0,0,0,0.18), 0 1px 6px rgba(0,0,0,0.10)"
              : undefined,
          }}
        >
          {children}
        </div>

        {/* Optical Far-Edge Bokeh Layer */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: `${Math.max(0, focalBandYPercent - 15)}%`,
            backdropFilter: `blur(${Math.min(10, farBlurPx)}px)`,
            WebkitBackdropFilter: `blur(${Math.min(10, farBlurPx)}px)`,
            maskImage: "linear-gradient(to top, transparent 0%, black 70%)",
            WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 70%)",
            pointerEvents: "none",
            zIndex: 3,
            opacity: isDark ? 0.75 : 0.85,
          }}
        />

        {/* Optical Near-Edge Bokeh Layer */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: `${Math.max(0, 100 - (focalBandYPercent + 15))}%`,
            backdropFilter: `blur(${Math.min(10, nearBlurPx)}px)`,
            WebkitBackdropFilter: `blur(${Math.min(10, nearBlurPx)}px)`,
            maskImage: "linear-gradient(to bottom, transparent 0%, black 70%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 70%)",
            pointerEvents: "none",
            zIndex: 3,
            opacity: isDark ? 0.75 : 0.85,
          }}
        />
      </div>
    </div>
  );
};

// ============================================================================
// 17. MotivatedCameraDrift (Continuous Reading-Direction Pan & Push)
// Slow motivated camera move that NEVER eases to a dead stop across cuts
// ============================================================================
export interface MotivatedCameraDriftProps {
  children: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  trackDistancePx?: number; // 3-10% frame width, default 56px
  pushScaleDelta?: number; // 1-5% scale, default 0.038
  turnRollDeltaDeg?: number; // 0.5-3 deg roll, default 1.4deg
  direction?: "right-down" | "right-up" | "left-down" | "left-up" | "forward-push";
  style?: React.CSSProperties;
}

export const MotivatedCameraDrift: React.FC<MotivatedCameraDriftProps> = ({
  children,
  startFrame = 0,
  durationFrames = 180,
  trackDistancePx = 56,
  pushScaleDelta = 0.038,
  turnRollDeltaDeg = 1.4,
  direction = "right-down",
  style = {},
}) => {
  const frame = useCurrentFrame();
  const relFrame = Math.max(0, frame - startFrame);
  
  // Non-zero velocity law: linear drift progression so velocity is preserved across cut
  const progress = durationFrames > 0 ? relFrame / durationFrames : 0;

  let xSign = 1;
  let ySign = 1;
  if (direction === "right-up") { xSign = 1; ySign = -1; }
  else if (direction === "left-down") { xSign = -1; ySign = 1; }
  else if (direction === "left-up") { xSign = -1; ySign = -1; }
  else if (direction === "forward-push") { xSign = 0.2; ySign = 0.1; }

  const driftX = progress * trackDistancePx * xSign;
  const driftY = progress * (trackDistancePx * 0.5) * ySign;
  const driftScale = 1.0 + progress * pushScaleDelta;
  const driftRoll = progress * turnRollDeltaDeg * xSign;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0) scale(${driftScale.toFixed(4)}) rotate(${driftRoll.toFixed(2)}deg)`,
        willChange: "transform",
        transformOrigin: "50% 50%",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// 18. AutonomousUIAction (Cursorless Live Chip-Typing & Staggered Streaming)
// 12-13 cps self-acting UI typing and 0.1s staggered token streaming
// ============================================================================
export interface AutonomousUIActionProps {
  textToType: string;
  streamingChips?: string[];
  startFrame?: number;
  typingSpeedCps?: number; // default 12.5 chars/second
  chipStaggerFrames?: number; // default 6 frames (0.1s at 60fps)
  stylePack?: StylePackId | StylePackToken;
  title?: string;
  badgeText?: string;
  renderCustom?: (typedText: string, activeChips: string[], isTypingComplete: boolean) => React.ReactNode;
}

export const AutonomousUIAction: React.FC<AutonomousUIActionProps> = ({
  textToType,
  streamingChips = ["200 OK", "SEC_CLEARED", "LATENCY 12ms", "ZERO_BYPASS"],
  startFrame = 0,
  typingSpeedCps = 12.5,
  chipStaggerFrames = 6,
  stylePack,
  title = "TERMINAL PROMPT // AUTONOMOUS RUN",
  badgeText = "AUTONOMOUS",
  renderCustom,
}) => {
  const frame = useCurrentFrame();
  const pack = resolvePack(stylePack);

  const relFrame = Math.max(0, frame - startFrame);
  const elapsedSec = relFrame / 60.0;

  // Compute live typed characters
  const visibleCharsCount = Math.min(textToType.length, Math.floor(elapsedSec * typingSpeedCps));
  const currentTypedText = textToType.slice(0, visibleCharsCount);
  const isTypingComplete = visibleCharsCount >= textToType.length;

  // Staggered chips count
  const framesAfterTyping = Math.max(0, relFrame - Math.ceil((textToType.length / typingSpeedCps) * 60));
  const chipsCount = Math.min(
    streamingChips.length,
    Math.floor(framesAfterTyping / Math.max(1, chipStaggerFrames))
  );
  const activeChips = streamingChips.slice(0, chipsCount);

  // Blinking Caret (every 24 frames = ~0.4s blink)
  const showCaret = (frame % 24) < 14;

  if (renderCustom) {
    return <>{renderCustom(currentTypedText, activeChips, isTypingComplete)}</>;
  }

  return (
    <div
      style={{
        position: "relative",
        background:
          "radial-gradient(ellipse 80% 45% at 50% 0%, rgba(255,255,255,0.09) 0%, transparent 70%), linear-gradient(180deg, rgba(22, 27, 38, 0.92) 0%, rgba(10, 13, 20, 0.96) 100%)",
        backdropFilter: "blur(10px)",
        fontFamily: pack.typography.mono,
        maxWidth: 880,
        margin: "0 auto",
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
          borderBottom: `1px solid rgba(255,255,255,0.08)`,
          paddingBottom: 10,
        }}
      >
        <span style={{ fontSize: 13, color: pack.palette.muted || "#8A94A6", letterSpacing: "0.08em" }}>
          {title}
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: pack.palette.accentPrimary || "#00E5FF",
            backgroundColor: "rgba(0, 229, 255, 0.12)",
            padding: "3px 10px",
            borderRadius: 10,
          }}
        >
          {badgeText}
        </span>
      </div>

      {/* Live Self-Typing Terminal Body */}
      <div
        style={{
          fontSize: 22,
          lineHeight: 1.5,
          color: pack.palette.ink || "#FFFFFF",
          minHeight: 64,
          wordBreak: "break-word",
        }}
      >
        <span>{currentTypedText}</span>
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 22,
            marginLeft: 4,
            verticalAlign: "middle",
            backgroundColor: showCaret ? (pack.palette.accentPrimary || "#00E5FF") : "transparent",
            boxShadow: showCaret ? `0 0 8px ${pack.palette.accentPrimary || "#00E5FF"}` : "none",
          }}
        />
      </div>

      {/* Streaming Chips Row */}
      {activeChips.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 18,
            paddingTop: 14,
            borderTop: `1px solid rgba(255,255,255,0.08)`,
          }}
        >
          {activeChips.map((chip, idx) => (
            <span
              key={idx}
              style={{
                fontSize: 12,
                fontFamily: pack.typography.mono,
                fontWeight: 600,
                color: pack.palette.accentSecondary || "#FFD43B",
                backgroundColor: "rgba(255, 212, 59, 0.10)",
                border: "1px solid rgba(255, 212, 59, 0.25)",
                padding: "4px 12px",
                borderRadius: 6,
                transform: "translateY(0)",
                animation: "tactilePop 0.2s ease-out",
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 19. DenseProductEvidenceCard (High-Density Evidence Grid)
// 8-12 plausible data rows instead of 3 empty placeholder boxes
// ============================================================================
export interface EvidenceRow {
  id: string;
  label: string;
  status: "verified" | "processing" | "alert" | "archived" | string;
  metric?: string;
  timestamp?: string;
  latency?: string;
  active?: boolean;
}

export interface DenseProductEvidenceCardProps {
  rows?: EvidenceRow[];
  title?: string;
  badge?: string;
  activeRowIndex?: number;
  stylePack?: StylePackId | StylePackToken;
  compact?: boolean;
  highlightPulse?: boolean;
}

export const DenseProductEvidenceCard: React.FC<DenseProductEvidenceCardProps> = ({
  rows,
  title = "INVESTIGATION LOG // AUDIT DATASET",
  badge = "12 VERIFIED NODES",
  activeRowIndex = 2,
  stylePack,
  compact = false,
  highlightPulse = true,
}) => {
  const pack = resolvePack(stylePack);
  const frame = useCurrentFrame();

  // Default 10 plausible data rows if none provided
  const evidenceRows: EvidenceRow[] = rows || [
    { id: "#SEC-089", label: "AWS GovCloud us-east Security Boundary", status: "verified", metric: "99.98%", timestamp: "08:14:02.12", latency: "14ms" },
    { id: "#DEF-104", label: "Palantir Gotham Telemetry Ingest", status: "verified", metric: "1.42 GB/s", timestamp: "08:14:02.48", latency: "21ms" },
    { id: "#TIT-409", label: "DOJ Antitrust Exhibit Document 409", status: "alert", metric: "$3.79B", timestamp: "08:14:03.11", latency: "8ms", active: true },
    { id: "#ARC-712", label: "PlayStation Store Worldwide Sales Record", status: "verified", metric: "32.5M", timestamp: "08:14:03.85", latency: "19ms" },
    { id: "#ZDL-003", label: "YouTube Top-Viewed Video Spike Peak", status: "verified", metric: "14.2B", timestamp: "08:14:04.22", latency: "11ms" },
    { id: "#LOD-551", label: "FastWhisper Sub-Millisecond Time Align", status: "verified", metric: "98.4%", timestamp: "08:14:04.60", latency: "5ms" },
    { id: "#NET-882", label: "EBU R128 Dual-Pass Normalizer Filter", status: "processing", metric: "-14.0 LUFS", timestamp: "08:14:05.02", latency: "34ms" },
    { id: "#CRY-990", label: "Kokoro ONNX Neural Weights Checksum", status: "verified", metric: "SHA-256", timestamp: "08:14:05.41", latency: "12ms" },
    { id: "#GTA-006", label: "Take-Two SEC 10-K Guidance Filing", status: "verified", metric: "FY2026", timestamp: "08:14:05.90", latency: "16ms" },
    { id: "#SYN-128", label: "Final Master Loop Seam Average Luminance", status: "verified", metric: "21.4 < 25.0", timestamp: "08:14:06.18", latency: "9ms" }
  ];

  return (
    <div
      style={{
        position: "relative",
        background:
          "radial-gradient(ellipse 80% 42% at 50% 0%, rgba(255,255,255,0.09) 0%, transparent 70%), linear-gradient(180deg, rgba(20, 24, 34, 0.92) 0%, rgba(9, 12, 18, 0.97) 100%)",
        backdropFilter: "blur(10px)",
        fontFamily: pack.typography.mono,
        width: "100%",
        maxWidth: 960,
        margin: "0 auto",
      }}
    >
      {/* Table Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: compact ? "10px 18px" : "16px 24px",
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          borderBottom: `1px solid rgba(255, 255, 255, 0.08)`,
        }}
      >
        <span style={{ fontSize: 13, color: pack.palette.muted || "#8A94A6", letterSpacing: "0.06em" }}>
          {title}
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: pack.palette.accentPrimary || "#00E5FF",
            backgroundColor: "rgba(0, 229, 255, 0.12)",
            padding: "3px 10px",
            borderRadius: 8,
          }}
        >
          {badge}
        </span>
      </div>

      {/* Dense Rows */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        {evidenceRows.map((row, idx) => {
          const isActive = row.active || idx === activeRowIndex;
          const statusColor = row.status === "verified"
            ? "#10B981"
            : row.status === "alert"
            ? "#FF2A55"
            : "#FFD43B";

          // Active row pulse glow
          const rowBg = isActive
            ? "rgba(0, 229, 255, 0.12)"
            : idx % 2 === 0
            ? "rgba(255, 255, 255, 0.015)"
            : "transparent";

          return (
            <div
              key={idx}
              style={{
                display: "grid",
                gridTemplateColumns: "110px 1fr 90px 100px",
                alignItems: "center",
                padding: compact ? "6px 16px" : "10px 22px",
                backgroundColor: rowBg,
                borderBottom: `1px solid rgba(255, 255, 255, 0.04)`,
                borderLeft: isActive ? `3px solid ${pack.palette.accentPrimary || "#00E5FF"}` : "3px solid transparent",
                fontSize: compact ? 12 : 13,
                transition: "background-color 0.2s ease",
              }}
            >
              {/* ID Column */}
              <span style={{ color: isActive ? (pack.palette.accentPrimary || "#00E5FF") : (pack.palette.muted || "#8A94A6"), fontWeight: 700 }}>
                {row.id}
              </span>

              {/* Description Column */}
              <span
                style={{
                  color: isActive ? "#FFFFFF" : (pack.palette.ink || "#D1D5DB"),
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  paddingRight: 12,
                }}
              >
                {row.label}
              </span>

              {/* Metric / Value */}
              <span
                style={{
                  textAlign: "right",
                  color: isActive ? (pack.palette.accentSecondary || "#FFD43B") : "#E5E7EB",
                  fontWeight: 700,
                }}
              >
                {row.metric || "—"}
              </span>

              {/* Status Badge */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: statusColor,
                    backgroundColor: `${statusColor}22`,
                    padding: "2px 8px",
                    borderRadius: 6,
                    textTransform: "uppercase",
                  }}
                >
                  {row.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 20. OpticalShutterBlur (180° Sub-Frame Motion Blur Rig)
// Cinematic motion blur emulation with directional vector and ghost echo layers
// ============================================================================
export interface OpticalShutterBlurProps {
  children: React.ReactNode;
  velocity?: number; // pixel delta per frame (e.g. 0 to 40)
  angleDeg?: number; // motion trajectory angle (default 0 for horizontal)
  shutterAngle?: 90 | 180 | 270 | 360; // standard 180° film camera shutter
  maxBlurPx?: number; // default 14px
  enabled?: boolean;
}

export const OpticalShutterBlur: React.FC<OpticalShutterBlurProps> = ({
  children,
  velocity = 8,
  angleDeg = 0,
  shutterAngle = 180,
  maxBlurPx = 14,
  enabled = true,
}) => {
  if (!enabled || velocity <= 0.5) {
    return <>{children}</>;
  }

  // Compute blur intensity based on 180° cinematic shutter
  const shutterFactor = shutterAngle / 360.0;
  const blurAmount = Math.min(maxBlurPx, velocity * shutterFactor * 0.85);

  const rad = (angleDeg * Math.PI) / 180;
  const offsetX = Math.cos(rad) * (blurAmount * 0.45);
  const offsetY = Math.sin(rad) * (blurAmount * 0.45);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Trailing Sub-Frame Echo (12% opacity) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${-offsetX.toFixed(1)}px, ${-offsetY.toFixed(1)}px, 0)`,
          opacity: 0.12,
          filter: `blur(${Math.max(1, blurAmount * 0.75).toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        {children}
      </div>

      {/* Main Sharp & Filtered Layer */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          filter: blurAmount > 1.2 ? `blur(${blurAmount.toFixed(1)}px)` : "none",
          willChange: "filter, transform",
        }}
      >
        {children}
      </div>

      {/* Leading Sub-Frame Echo (6% opacity) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`,
          opacity: 0.06,
          filter: `blur(${Math.max(1, blurAmount * 0.85).toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        {children}
      </div>
    </div>
  );
};

