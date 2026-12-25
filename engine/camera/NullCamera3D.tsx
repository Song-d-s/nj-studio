import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// ============================================================================
// NJ STUDIO OS v9.7 — GLOBAL 3D NULL CAMERA ENGINE (RACK-FOCUS + DEPTH FOG)
// Location: .\engine\camera\NullCamera3D.tsx
// ============================================================================

export interface NullCameraKeyframe {
  frame: number;
  x: number;
  y: number;
  z: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  focusDistance: number;
  depthOfField?: number;
}

export interface NullCameraContextValue {
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  fov: number;
  focusDistance: number;
  depthOfField: number;
  blurStrength: number;
  velocityBlurPx: number;
  fogNear: number;
  fogFar: number;
  fogColor: string;
}

const NullCameraContext = createContext<NullCameraContextValue>({
  cameraX: 0,
  cameraY: 0,
  cameraZ: 900,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  fov: 55,
  focusDistance: 0,
  depthOfField: 140,
  blurStrength: 0.014,
  velocityBlurPx: 0,
  fogNear: 950,
  fogFar: 2200,
  fogColor: "#06080E",
});

export interface NullCamera3DProps {
  cameraX?: number;
  cameraY?: number;
  cameraZ?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  fov?: number;
  focusDistance?: number;
  depthOfField?: number;
  blurStrength?: number;
  fogNear?: number;
  fogFar?: number;
  fogColor?: string;
  keyframes?: NullCameraKeyframe[];
  children: React.ReactNode;
}

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

interface EvaluatedCameraState {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  focusDistance: number;
  depthOfField: number;
}

const evaluateKeyframes = (
  sorted: NullCameraKeyframe[],
  targetFrame: number,
  defaults: EvaluatedCameraState
): EvaluatedCameraState => {
  if (targetFrame <= sorted[0].frame) {
    const k = sorted[0];
    return {
      x: k.x,
      y: k.y,
      z: k.z,
      rotX: k.rotX ?? defaults.rotX,
      rotY: k.rotY ?? defaults.rotY,
      rotZ: k.rotZ ?? defaults.rotZ,
      focusDistance: k.focusDistance,
      depthOfField: k.depthOfField ?? defaults.depthOfField,
    };
  }
  if (targetFrame >= sorted[sorted.length - 1].frame) {
    const k = sorted[sorted.length - 1];
    return {
      x: k.x,
      y: k.y,
      z: k.z,
      rotX: k.rotX ?? defaults.rotX,
      rotY: k.rotY ?? defaults.rotY,
      rotZ: k.rotZ ?? defaults.rotZ,
      focusDistance: k.focusDistance,
      depthOfField: k.depthOfField ?? defaults.depthOfField,
    };
  }
  let idx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (targetFrame >= sorted[i].frame && targetFrame <= sorted[i + 1].frame) {
      idx = i;
      break;
    }
  }
  const k0 = sorted[idx];
  const k1 = sorted[idx + 1];
  const rawT = (targetFrame - k0.frame) / Math.max(1, k1.frame - k0.frame);
  const t = easeInOutCubic(Math.max(0, Math.min(1, rawT)));

  return {
    x: lerp(k0.x, k1.x, t),
    y: lerp(k0.y, k1.y, t),
    z: lerp(k0.z, k1.z, t),
    rotX: lerp(k0.rotX ?? defaults.rotX, k1.rotX ?? defaults.rotX, t),
    rotY: lerp(k0.rotY ?? defaults.rotY, k1.rotY ?? defaults.rotY, t),
    rotZ: lerp(k0.rotZ ?? defaults.rotZ, k1.rotZ ?? defaults.rotZ, t),
    focusDistance: lerp(k0.focusDistance, k1.focusDistance, t),
    depthOfField: lerp(k0.depthOfField ?? defaults.depthOfField, k1.depthOfField ?? defaults.depthOfField, t),
  };
};

export const NullCamera3D: React.FC<NullCamera3DProps> = ({
  cameraX = 0,
  cameraY = 0,
  cameraZ = 900,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  fov = 55,
  focusDistance = 0,
  depthOfField = 140,
  blurStrength = 0.014,
  fogNear = 950,
  fogFar = 2200,
  fogColor = "#06080E",
  keyframes,
  children,
}) => {
  const frame = useCurrentFrame();

  const defaults: EvaluatedCameraState = {
    x: cameraX,
    y: cameraY,
    z: cameraZ,
    rotX,
    rotY,
    rotZ,
    focusDistance,
    depthOfField,
  };

  let state = defaults;
  let velocityBlurPx = 0;

  if (keyframes && keyframes.length > 0) {
    const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
    state = evaluateKeyframes(sorted, frame, defaults);
    if (frame > 0) {
      const prev = evaluateKeyframes(sorted, frame - 1, defaults);
      const speed = Math.hypot(state.x - prev.x, state.y - prev.y, (state.z - prev.z) * 0.6);
      velocityBlurPx = Math.min(6, speed * 0.045);
    }
  }

  return (
    <NullCameraContext.Provider
      value={{
        cameraX: state.x,
        cameraY: state.y,
        cameraZ: state.z,
        rotX: state.rotX,
        rotY: state.rotY,
        rotZ: state.rotZ,
        fov,
        focusDistance: state.focusDistance,
        depthOfField: state.depthOfField,
        blurStrength,
        velocityBlurPx,
        fogNear,
        fogFar,
        fogColor,
      }}
    >
      <AbsoluteFill
        style={{
          overflow: "hidden",
          perspective: 1400,
          backgroundColor: fogColor,
        }}
      >
        <AbsoluteFill
          style={{
            transform: `rotateX(${state.rotX.toFixed(2)}deg) rotateY(${state.rotY.toFixed(
              2
            )}deg) rotateZ(${state.rotZ.toFixed(2)}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </NullCameraContext.Provider>
  );
};

export interface CameraLayer3DProps {
  x?: number;
  y?: number;
  z?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  scale?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const CameraLayer3D: React.FC<CameraLayer3DProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  scale = 1,
  style,
  children,
}) => {
  const cam = useContext(NullCameraContext);

  // Distance in front of the camera (camera looks down -Z)
  const dist = cam.cameraZ - z;
  if (dist <= 40) {
    return null;
  }

  const focalLen = 900 / (2 * Math.tan((cam.fov * Math.PI) / 360)) * 1.04;
  const perspScale = (focalLen / dist) * scale;
  const relX = (x - cam.cameraX) * perspScale;
  const relY = (y - cam.cameraY) * perspScale;

  // Dynamic optical rack-focus blur + velocity shutter motion blur
  const layerRelativeZ = z;
  const blurPx = Math.max(
    0,
    (Math.abs(layerRelativeZ - cam.focusDistance) - cam.depthOfField / 2) * cam.blurStrength
  );
  const totalBlurPx = blurPx + cam.velocityBlurPx;

  // Depth-based atmospheric fog between fogNear and fogFar
  const fogT = Math.max(
    0,
    Math.min(1, (dist - cam.fogNear) / Math.max(1, cam.fogFar - cam.fogNear))
  );

  const hasLayerRot = rotX !== 0 || rotY !== 0 || rotZ !== 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        transform: `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0) scale(${perspScale.toFixed(
          4
        )})`,
        filter: totalBlurPx > 0.15 ? `blur(${Math.min(18, totalBlurPx).toFixed(2)}px)` : undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {hasLayerRot ? (
        <div
          style={{
            transform: `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
              2
            )}deg) rotateZ(${rotZ.toFixed(2)}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {children}
        </div>
      ) : (
        children
      )}
      {fogT > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: cam.fogColor,
            opacity: Number((fogT * 0.58).toFixed(3)),
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
