import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  breatheDrift,
  velocityToOptics,
  violentSnap,
  whipZoom,
} from "./SpeedGraphCurves";

export interface CameraKeyframe {
  frame: number;
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  curve?: "violentSnap" | "whipZoom";
}

export interface CameraState3D {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  velocity: number;
}

const Camera3DContext = createContext<CameraState3D>({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  velocity: 0,
});

export function useCamera3D(): CameraState3D {
  return useContext(Camera3DContext);
}

export function evaluateCameraTrack(
  track: CameraKeyframe[],
  frame: number,
  fps = 60
): CameraState3D {
  const sorted = [...track].sort((a, b) => a.frame - b.frame);
  const drift = breatheDrift(frame, fps);

  if (sorted.length === 0) {
    return { x: drift.x, y: drift.y, z: drift.z, rx: drift.rx, ry: drift.ry, rz: drift.rz, velocity: 0 };
  }
  if (frame <= sorted[0].frame) {
    const k = sorted[0];
    return {
      x: k.x + drift.x,
      y: k.y + drift.y,
      z: k.z + drift.z,
      rx: (k.rx ?? 0) + drift.rx,
      ry: (k.ry ?? 0) + drift.ry,
      rz: (k.rz ?? 0) + drift.rz,
      velocity: 0,
    };
  }
  if (frame >= sorted[sorted.length - 1].frame) {
    const k = sorted[sorted.length - 1];
    return {
      x: k.x + drift.x,
      y: k.y + drift.y,
      z: k.z + drift.z,
      rx: (k.rx ?? 0) + drift.rx,
      ry: (k.ry ?? 0) + drift.ry,
      rz: (k.rz ?? 0) + drift.rz,
      velocity: 0,
    };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const k0 = sorted[i];
    const k1 = sorted[i + 1];
    if (frame >= k0.frame && frame <= k1.frame) {
      const dur = Math.max(1, k1.frame - k0.frame);
      const rawT = (frame - k0.frame) / dur;
      const mode = k1.curve ?? "whipZoom";
      let eased = 0;
      let vel = 0;
      if (mode === "violentSnap") {
        eased = violentSnap(rawT);
        const dt = 0.015;
        const dv = Math.abs(violentSnap(rawT + dt) - violentSnap(rawT - dt)) / (2 * dt);
        vel = Math.min(1, dv / 4.0);
      } else {
        const res = whipZoom(rawT);
        eased = res.value;
        vel = res.velocity;
      }

      const lerp = (a: number, b: number) => a + (b - a) * eased;
      return {
        x: lerp(k0.x, k1.x) + drift.x,
        y: lerp(k0.y, k1.y) + drift.y,
        z: lerp(k0.z, k1.z) + drift.z,
        rx: lerp(k0.rx ?? 0, k1.rx ?? 0) + drift.rx,
        ry: lerp(k0.ry ?? 0, k1.ry ?? 0) + drift.ry,
        rz: lerp(k0.rz ?? 0, k1.rz ?? 0) + drift.rz,
        velocity: vel,
      };
    }
  }

  const last = sorted[sorted.length - 1];
  return {
    x: last.x + drift.x,
    y: last.y + drift.y,
    z: last.z + drift.z,
    rx: (last.rx ?? 0) + drift.rx,
    ry: (last.ry ?? 0) + drift.ry,
    rz: (last.rz ?? 0) + drift.rz,
    velocity: 0,
  };
}

export interface ContinuousCamera3DProps {
  track: CameraKeyframe[];
  children: React.ReactNode;
  perspectivePx?: number;
  backgroundColor?: string;
}

export const ContinuousCamera3D: React.FC<ContinuousCamera3DProps> = ({
  track,
  children,
  perspectivePx = 1600,
  backgroundColor = "#04060B",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = evaluateCameraTrack(track, frame, fps);
  const { motionBlurPx, rgbSplitPx } = velocityToOptics(cam.velocity);
  const uid = useId().replace(/:/g, "");
  const blurFilterId = `v11_blur_${uid}`;

  return (
    <Camera3DContext.Provider value={cam}>
      <AbsoluteFill
        style={{
          backgroundColor,
          perspective: `${perspectivePx}px`,
          perspectiveOrigin: "50% 50%",
          overflow: "hidden",
        }}
      >
        {motionBlurPx > 0.2 && (
          <svg width={0} height={0} style={{ position: "absolute", pointerEvents: "none" }}>
            <defs>
              <filter id={blurFilterId}>
                <feGaussianBlur stdDeviation={`${(motionBlurPx * 0.55).toFixed(2)} ${(motionBlurPx * 0.25).toFixed(2)}`} />
              </filter>
            </defs>
          </svg>
        )}

        <AbsoluteFill
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "50% 50%",
            transform: `rotateZ(${(-cam.rz).toFixed(3)}deg) rotateY(${(-cam.ry).toFixed(3)}deg) rotateX(${(-cam.rx).toFixed(3)}deg)`,
            filter: motionBlurPx > 0.2 ? `url(#${blurFilterId})` : undefined,
            willChange: "transform, filter",
          }}
        >
          {children}
        </AbsoluteFill>

        {/* Subtle velocity-coupled RGB edge split ONLY during fast camera snaps */}
        {rgbSplitPx > 0.5 && (
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              mixBlendMode: "screen",
              opacity: Math.min(0.65, rgbSplitPx / 12),
              boxShadow: `inset ${rgbSplitPx.toFixed(1)}px 0 ${(rgbSplitPx * 2.5).toFixed(1)}px rgba(255, 42, 85, 0.55), inset -${rgbSplitPx.toFixed(1)}px 0 ${(rgbSplitPx * 2.5).toFixed(1)}px rgba(0, 229, 255, 0.55)`,
            }}
          />
        )}
      </AbsoluteFill>
    </Camera3DContext.Provider>
  );
};

export interface WorldNodeProps {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  isForegroundBokeh?: boolean;
  dofBlurMultiplier?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const WorldNode: React.FC<WorldNodeProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  isForegroundBokeh = false,
  dofBlurMultiplier = 1.0,
  children,
  style,
}) => {
  const cam = useCamera3D();
  // Relative position to camera so parent preserve-3d layer stays at Z=0 and is never culled
  const relX = x - cam.x;
  const relY = y - cam.y;
  const relZ = z - cam.z; // negative means in front of the camera lens
  // Cull nodes behind/too close to lens (> -150) or too far away (< -2600)
  if (relZ > -150 || relZ < -2600) return null;

  // Smooth opacity fade near front (-400 -> -150) and far (-2600 -> -2100) boundaries
  const nearFade = relZ > -400 ? Math.max(0, (-150 - relZ) / 250) : 1;
  const farFade = relZ < -2100 ? Math.max(0, (relZ + 2600) / 500) : 1;
  const visibilityOpacity = nearFade * farFade;

  // Active nodes sit ~1200px in front of cam.z (relZ ≈ -1200 -> effective Z = 0 -> 1:1 scale)
  const effectiveZ = 1200 + relZ;
  const distFromFocal = Math.abs(relZ + 1200);
  const dofBlur = isForegroundBokeh
    ? 9 + Math.min(8, Math.abs(relZ + 800) / 180)
    : distFromFocal > 280
      ? Math.min(12, ((distFromFocal - 280) / 150) * dofBlurMultiplier)
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        transformStyle: "preserve-3d",
        transform: `translate3d(${relX.toFixed(2)}px, ${relY.toFixed(2)}px, ${effectiveZ.toFixed(2)}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        filter: dofBlur > 0.25 ? `blur(${dofBlur.toFixed(1)}px)` : undefined,
        opacity: visibilityOpacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface SpecularSheenProps {
  intensity?: number;
  color?: string;
}

export const SpecularSheen: React.FC<SpecularSheenProps> = ({
  intensity = 0.42,
  color = "rgba(255, 255, 255, 0.85)",
}) => {
  const cam = useCamera3D();
  // Slide specular reflection dynamically in response to camera ry rotation
  const sweepPct = Math.max(-40, Math.min(140, 50 + cam.ry * 3.8));

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        pointerEvents: "none",
        overflow: "hidden",
        opacity: intensity,
        background: `linear-gradient(112deg, transparent ${sweepPct - 24}%, ${color} ${sweepPct}%, transparent ${sweepPct + 24}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};
