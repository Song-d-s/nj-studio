import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { studioSnap } from "../primitives/curves";
import type { CameraVelocitySample } from "../post/CinemaCompositor";

export type CameraTransitionPreset =
  | "zDiveThrough"
  | "whipPanHorizontal"
  | "craneTiltReveal"
  | "orbitLock";

export interface WorldPose {
  x: number;
  y: number;
  z: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
}

export interface WorldBeatSpec {
  id: string;
  startFrame: number;
  endFrame: number;
  pose: WorldPose;
  transitionIn?: CameraTransitionPreset;
  transitionFrames?: number; // e.g. 12 frames = 0.20s for whipPanHorizontal
  /** Optional 3-plane children, or single ReactNode placed at midground 1.0x */
  backgroundLayer?: React.ReactNode;
  content: React.ReactNode;
  foregroundLayer?: React.ReactNode;
}

export interface ContinuousWorldRigProps {
  beats: WorldBeatSpec[];
  width?: number;
  height?: number;
  perspectivePx?: number;
  /** Disable 0.4%/s depth drift & transition blur for razor-sharp 16-bit pixel art */
  disableDepthDrift?: boolean;
  /** Callback optional reader if caller wants velocity; pure helper evaluateWorldRigCamera is also exported */
  children?: React.ReactNode;
}

export interface WorldCameraState {
  cameraPose: Required<WorldPose>;
  velocity: CameraVelocitySample;
}

export interface BeatRenderState {
  isActive: boolean;
  isTransitioningOut: boolean;
  opacity: number;
  visibility: "visible" | "hidden";
  pointerEvents: "auto" | "none";
  extraTransform: string;
  filter?: string;
}

function easeTransitionCurve(u: number, preset: CameraTransitionPreset): number {
  const c = Math.max(0, Math.min(1, u));
  if (preset === "whipPanHorizontal") {
    // Fast whip S-curve inside 0.20s (12 frames)
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  return studioSnap(c);
}

function lerpPose(a: Required<WorldPose>, b: Required<WorldPose>, u: number): Required<WorldPose> {
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    z: a.z + (b.z - a.z) * u,
    rotateX: a.rotateX + (b.rotateX - a.rotateX) * u,
    rotateY: a.rotateY + (b.rotateY - a.rotateY) * u,
    rotateZ: a.rotateZ + (b.rotateZ - a.rotateZ) * u,
  };
}

function normalizePose(p: WorldPose): Required<WorldPose> {
  return {
    x: p.x,
    y: p.y,
    z: p.z,
    rotateX: p.rotateX ?? 0,
    rotateY: p.rotateY ?? 0,
    rotateZ: p.rotateZ ?? 0,
  };
}

/**
 * Strict Active-Beat Isolation Evaluator (NJ Studio OS v7.0.1)
 * Enforces that ONLY ONE beat container is visible (opacity: 1; visibility: visible) during its active window.
 * All past and future beats stay strictly hidden (opacity: 0; visibility: hidden; pointer-events: none) outside
 * their active window + max 0.25s transition window.
 *
 * Outgoing transitions:
 * - whipPanHorizontal: slides completely off-screen (translateX(-115%), opacity: 0) before visibility: hidden.
 * - zDiveThrough: pushes past camera (translateZ(+500px), opacity: 0, blur(8px)) before visibility: hidden.
 */
export function computeBeatRenderState(
  beatIndex: number,
  activeIdx: number,
  activeBeat: WorldBeatSpec | undefined,
  frame: number,
  fps: number,
  disableBlur = false
): BeatRenderState {
  if (!activeBeat) {
    return {
      isActive: false,
      isTransitioningOut: false,
      opacity: 0,
      visibility: "hidden",
      pointerEvents: "none",
      extraTransform: "",
    };
  }

  const maxTransFrames = Math.min(
    Math.round(0.25 * fps),
    activeBeat.transitionFrames ?? Math.round(0.25 * fps)
  );
  const isTransitioning =
    activeIdx > 0 &&
    frame >= activeBeat.startFrame &&
    frame < activeBeat.startFrame + maxTransFrames;

  // 1. Primary Active Beat
  if (beatIndex === activeIdx) {
    if (isTransitioning) {
      const u = Math.min(1, Math.max(0, (frame - activeBeat.startFrame) / maxTransFrames));
      const opacity = interpolate(u, [0, 1], [0.1, 1]);
      return {
        isActive: true,
        isTransitioningOut: false,
        opacity,
        visibility: "visible",
        pointerEvents: "auto",
        extraTransform: "",
      };
    }
    return {
      isActive: true,
      isTransitioningOut: false,
      opacity: 1,
      visibility: "visible",
      pointerEvents: "auto",
      extraTransform: "",
    };
  }

  // 2. Outgoing Beat during transition window (max 0.25s)
  if (beatIndex === activeIdx - 1 && isTransitioning) {
    const u = Math.min(1, Math.max(0, (frame - activeBeat.startFrame) / maxTransFrames));
    const preset = activeBeat.transitionIn ?? "zDiveThrough";
    const opacity = Math.max(0, 1 - u * 1.15);
    const isVisible = opacity > 0.005;

    if (preset === "whipPanHorizontal") {
      const tx = interpolate(u, [0, 1], [0, -115]);
      return {
        isActive: false,
        isTransitioningOut: true,
        opacity,
        visibility: isVisible ? "visible" : "hidden",
        pointerEvents: "none",
        extraTransform: ` translateX(${tx.toFixed(2)}%)`,
      };
    } else if (preset === "zDiveThrough") {
      const tz = interpolate(u, [0, 1], [0, 500]);
      const blurPx = disableBlur ? 0 : interpolate(u, [0, 1], [0, 8]);
      return {
        isActive: false,
        isTransitioningOut: true,
        opacity,
        visibility: isVisible ? "visible" : "hidden",
        pointerEvents: "none",
        extraTransform: ` translateZ(${tz.toFixed(1)}px)`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
      };
    } else {
      return {
        isActive: false,
        isTransitioningOut: true,
        opacity,
        visibility: isVisible ? "visible" : "hidden",
        pointerEvents: "none",
        extraTransform: "",
      };
    }
  }

  // 3. All past and future beats outside active & transition window
  return {
    isActive: false,
    isTransitioningOut: false,
    opacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    extraTransform: "",
  };
}

/**
 * Pure deterministic camera pose + optical velocity evaluator.
 * Pass to CinemaCompositor's `velocity` prop so optical motion blur tracks whip-pans and Z-dives automatically.
 */
export function evaluateWorldRigCamera(
  beats: WorldBeatSpec[],
  frame: number,
  fps = 60,
  disableDepthDrift = false
): WorldCameraState {
  if (!beats || beats.length === 0) {
    return {
      cameraPose: { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0 },
      velocity: { dx: 0, dy: 0, dScale: 0, dRot: 0 },
    };
  }

  const evalAtFrame = (f: number): Required<WorldPose> => {
    let activeIdx = beats.findIndex((b) => f >= b.startFrame && f < b.endFrame);
    if (activeIdx < 0) activeIdx = f < beats[0].startFrame ? 0 : beats.length - 1;

    const cur = beats[activeIdx];
    const targetPose = normalizePose(cur.pose);
    const prevPose = activeIdx > 0 ? normalizePose(beats[activeIdx - 1].pose) : targetPose;
    const preset = cur.transitionIn ?? "zDiveThrough";
    const defaultFrames = preset === "whipPanHorizontal" ? Math.round(0.2 * fps) : 22;
    const transFrames = Math.max(4, cur.transitionFrames ?? defaultFrames);

    const rel = Math.max(0, f - cur.startFrame);
    const uRaw = Math.min(1, rel / transFrames);
    const u = easeTransitionCurve(uRaw, preset);

    const base = activeIdx > 0 ? lerpPose(prevPose, targetPose, u) : targetPose;

    // Continuous 0.4%/s motivated camera drift + macro orbit arc when orbitLock is active
    const dur = Math.max(1, cur.endFrame - cur.startFrame);
    const holdU = Math.max(0, Math.min(1, rel / dur));
    const secDrift = disableDepthDrift ? 0 : (f / Math.max(1, fps)) * 0.004; // 0.4%/s depth push
    const orbitYaw = preset === "orbitLock" ? Math.sin(holdU * Math.PI) * 18 : 0; // 18 deg arc inside 15-22 deg target
    const cranePitch = preset === "craneTiltReveal" ? interpolate(holdU, [0, 1], [-6, 4]) : 0;

    return {
      x: base.x,
      y: base.y,
      z: base.z + secDrift * 320,
      rotateX: base.rotateX + cranePitch,
      rotateY: base.rotateY + orbitYaw,
      rotateZ: base.rotateZ + (disableDepthDrift ? 0 : 0.01), // subpixel anti-snap
    };
  };

  const pNow = evalAtFrame(frame);
  const pPrev = evalAtFrame(Math.max(0, frame - 1));

  return {
    cameraPose: pNow,
    velocity: {
      dx: pNow.x - pPrev.x,
      dy: pNow.y - pPrev.y,
      dScale: (pNow.z - pPrev.z) / 1400,
      dRot: Math.abs(pNow.rotateY - pPrev.rotateY) + Math.abs(pNow.rotateX - pPrev.rotateX),
    },
  };
}

/**
 * ContinuousWorldRig — NJ Studio OS v7.0.1 Shared 3D World Camera Rig
 * Eliminates slide-deck fades by keeping beats inside one continuous 3D coordinate space
 * with true 0.6x / 1.0x / 1.4x 3-plane parallax and strict active-beat visibility isolation.
 */
export const ContinuousWorldRig: React.FC<ContinuousWorldRigProps> = ({
  beats,
  width = 1080,
  height = 1920,
  perspectivePx = 1200,
  disableDepthDrift = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cameraPose } = evaluateWorldRigCamera(beats, frame, fps, disableDepthDrift);

  let activeIdx = beats.findIndex((b) => frame >= b.startFrame && frame < b.endFrame);
  if (activeIdx < 0) {
    activeIdx = frame < (beats[0]?.startFrame ?? 0) ? 0 : beats.length - 1;
  }
  const activeBeat = beats[activeIdx];

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        ...(disableDepthDrift
          ? {}
          : {
              perspective: `${perspectivePx}px`,
              perspectiveOrigin: "50% 50%",
            }),
      }}
    >
      {/* Plane 1: Background Backdrop Layer @ 0.6x parallax speed */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          ...(disableDepthDrift
            ? {
                transform: `translate(${Math.round(-cameraPose.x * 0.6)}px, ${Math.round(
                  -cameraPose.y * 0.6
                )}px)`,
              }
            : {
                transformStyle: "preserve-3d",
                transform: `translate3d(${(-cameraPose.x * 0.6).toFixed(2)}px, ${(-cameraPose.y * 0.6).toFixed(
                  2
                )}px, ${(cameraPose.z * 0.6).toFixed(2)}px) rotateY(${(-cameraPose.rotateY * 0.45).toFixed(2)}deg)`,
                willChange: "transform",
              }),
          zIndex: 1,
        }}
      >
        {beats.map((b, idx) => {
          if (!b.backgroundLayer) return null;
          const state = computeBeatRenderState(idx, activeIdx, activeBeat, frame, fps, disableDepthDrift);
          if (state.visibility === "hidden" || state.opacity <= 0.005) return null;

          return (
            <div
              key={`bg-${b.id}`}
              style={{
                position: "absolute",
                inset: 0,
                opacity: state.opacity,
                visibility: state.visibility,
                pointerEvents: state.pointerEvents,
                filter: state.filter,
                transform: disableDepthDrift
                  ? `translate(${Math.round(b.pose.x * 0.6)}px, ${Math.round(b.pose.y * 0.6)}px)${state.extraTransform}`
                  : `translate3d(${(b.pose.x * 0.6).toFixed(1)}px, ${(b.pose.y * 0.6).toFixed(1)}px, ${(
                      -b.pose.z * 0.6
                    ).toFixed(1)}px)${state.extraTransform}`,
              }}
            >
              {b.backgroundLayer}
            </div>
          );
        })}
      </div>

      {/* Plane 2: Midground Shared 3D World @ 1.0x camera speed with Strict Beat Isolation */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          ...(disableDepthDrift
            ? {
                transform: `translate(${Math.round(-cameraPose.x)}px, ${Math.round(-cameraPose.y)}px)`,
              }
            : {
                transformStyle: "preserve-3d",
                transform: `translate3d(${(-cameraPose.x).toFixed(2)}px, ${(-cameraPose.y).toFixed(
                  2
                )}px, ${cameraPose.z.toFixed(2)}px) rotateX(${(-cameraPose.rotateX).toFixed(
                  2
                )}deg) rotateY(${(-cameraPose.rotateY).toFixed(2)}deg) rotateZ(${(-cameraPose.rotateZ).toFixed(2)}deg)`,
                willChange: "transform",
              }),
          zIndex: 10,
        }}
      >
        {beats.map((b, idx) => {
          const state = computeBeatRenderState(idx, activeIdx, activeBeat, frame, fps, disableDepthDrift);
          if (state.visibility === "hidden" || state.opacity <= 0.005) {
            return (
              <div
                key={b.id}
                data-beat-id={b.id}
                data-beat-active="false"
                data-beat-visible="false"
                style={{
                  display: "none",
                  opacity: 0,
                  visibility: "hidden",
                  pointerEvents: "none",
                }}
              />
            );
          }

          return (
            <div
              key={b.id}
              data-beat-id={b.id}
              data-beat-active={state.isActive ? "true" : "false"}
              data-beat-visible={state.visibility === "visible" ? "true" : "false"}
              style={{
                position: "absolute",
                width,
                height,
                left: 0,
                top: 0,
                opacity: state.opacity,
                visibility: state.visibility,
                pointerEvents: state.pointerEvents,
                filter: state.filter,
                transform: disableDepthDrift
                  ? `translate(${Math.round(b.pose.x)}px, ${Math.round(b.pose.y)}px)${state.extraTransform}`
                  : `translate3d(${b.pose.x}px, ${b.pose.y}px, ${-b.pose.z}px) rotateX(${
                      b.pose.rotateX ?? 0
                    }deg) rotateY(${b.pose.rotateY ?? 0}deg) rotateZ(${b.pose.rotateZ ?? 0}deg)${state.extraTransform}`,
                ...(disableDepthDrift
                  ? {}
                  : {
                      transformStyle: "preserve-3d",
                      backfaceVisibility: "hidden",
                    }),
              }}
            >
              {b.content}
            </div>
          );
        })}
        {children}
      </div>

      {/* Plane 3: Foreground Bokeh / Dust / Halation Layer @ 1.4x parallax speed */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          ...(disableDepthDrift
            ? {
                transform: `translate(${Math.round(-cameraPose.x * 1.4)}px, ${Math.round(
                  -cameraPose.y * 1.4
                )}px)`,
              }
            : {
                transform: `translate3d(${(-cameraPose.x * 1.4).toFixed(2)}px, ${(-cameraPose.y * 1.4).toFixed(
                  2
                )}px, ${(cameraPose.z * 0.25).toFixed(2)}px)`,
                willChange: "transform",
              }),
          zIndex: 25,
        }}
      >
        {beats.map((b, idx) => {
          if (!b.foregroundLayer) return null;
          const state = computeBeatRenderState(idx, activeIdx, activeBeat, frame, fps, disableDepthDrift);
          if (state.visibility === "hidden" || state.opacity <= 0.005) return null;

          return (
            <div
              key={`fg-${b.id}`}
              style={{
                position: "absolute",
                inset: 0,
                opacity: state.opacity,
                visibility: state.visibility,
                pointerEvents: state.pointerEvents,
                transform: disableDepthDrift
                  ? `translate(${Math.round(b.pose.x * 1.4)}px, ${Math.round(b.pose.y * 1.4)}px)${state.extraTransform}`
                  : `translate3d(${(b.pose.x * 1.4).toFixed(1)}px, ${(b.pose.y * 1.4).toFixed(1)}px, 0)${state.extraTransform}`,
              }}
            >
              {b.foregroundLayer}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ContinuousWorldRig;
