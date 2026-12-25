import React from "react";
import { useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";

export interface CameraNullRigProps {
  x?: number;
  y?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  perspective?: number;
  handheldDrift?: boolean;
  driftIntensity?: number; // Capped at ±2px slow Perlin drift
  driftSpeed?: number;
  impactShake?: number; // Capped at 6px max decaying over 10 frames max
  aliveBob?: boolean; // NJ Studio OS v5.1: gentle ±1.5px floating bob across 100% of hold
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const CameraNullRig: React.FC<CameraNullRigProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  perspective = 1200,
  handheldDrift = true,
  driftIntensity = 1.0,
  driftSpeed = 0.008, // Slow, elegant ambient Perlin drift
  impactShake = 0,
  aliveBob = true,
  children,
  style,
}) => {
  const frame = useCurrentFrame();

  // 1. Organic Perlin noise handheld drift strictly capped at ±2px (Law 1)
  let driftX = 0;
  let driftY = 0;
  let driftRotZ = 0;

  if (handheldDrift && driftIntensity > 0) {
    driftX = noise2D("camNullX", frame * driftSpeed, 0) * 2 * Math.min(1.0, driftIntensity);
    driftY = noise2D("camNullY", frame * driftSpeed, 10) * 2 * Math.min(1.0, driftIntensity);
    driftRotZ = noise2D("camNullRot", frame * (driftSpeed * 0.8), 20) * 0.3 * Math.min(1.0, driftIntensity);
  }

  // 2. Impact shake capped at 6px max decaying over 10 frames max (Law 1)
  let shakeOffset = 0;
  if (impactShake > 0) {
    const cappedImpact = Math.min(6, impactShake);
    const decay = Math.max(0, 1 - frame / 10);
    shakeOffset = Math.sin(frame * 2.5) * cappedImpact * decay;
  }

  // 3. Alive Secondary Motion: gentle ±1.5px floating bob across hold (Law 5)
  let bobY = 0;
  let bobX = 0;
  if (aliveBob) {
    bobY = noise2D("aliveBobY", frame * 0.025, 50) * 1.5;
    bobX = noise2D("aliveBobX", frame * 0.020, 80) * 0.8;
  }

  const finalX = x + driftX + shakeOffset + bobX;
  const finalY = y + driftY + (shakeOffset * 0.7) + bobY;
  const finalRotZ = rotateZ + driftRotZ;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        perspective: `${perspective}px`,
        transformStyle: "preserve-3d",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          transform: `translate3d(${finalX}px, ${finalY}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${finalRotZ}deg) scale(${scale})`,
          transition: "transform 0.05s linear",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default CameraNullRig;
