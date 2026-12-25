import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CameraLayer3D, NullCamera3D, NullCameraKeyframe } from '../../camera/NullCamera3D';

export interface MultiLayer3DStageProps {
  keyframes?: NullCameraKeyframe[];
  fov?: number;
  focusDistance?: number;
  depthOfField?: number;
  blurStrength?: number;
  fogNear?: number;
  fogFar?: number;
  fogColor?: string;
  /** Layer 0 (z: -300, scale: 1.25): Full-bleed background plate / silk / concrete */
  backgroundLayer: React.ReactNode;
  /** Layer 1 (z: -80): Ambient StudioOverlayLayer, particles, radial glow blobs */
  ambientLayer?: React.ReactNode;
  /** Layer 2 (z: 0): Hero Diegetic UI, DeviceScreenPortal, CharacterLayer, or 3D subject */
  heroLayer: React.ReactNode;
  /** Layer 3 (z: +140): Foreground floating badges, kinetic callouts, or flare overlays */
  foregroundLayer?: React.ReactNode;
}

export const MultiLayer3DStage: React.FC<MultiLayer3DStageProps> = ({
  keyframes,
  fov = 52,
  focusDistance = 0,
  depthOfField = 180,
  blurStrength = 0.012,
  fogNear = 1100,
  fogFar = 2600,
  fogColor = '#06080E',
  backgroundLayer,
  ambientLayer,
  heroLayer,
  foregroundLayer,
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: fogColor }}>
      <NullCamera3D
        fov={fov}
        focusDistance={focusDistance}
        depthOfField={depthOfField}
        blurStrength={blurStrength}
        fogNear={fogNear}
        fogFar={fogFar}
        fogColor={fogColor}
        keyframes={keyframes}
      >
        {/* Layer 0: Slowest parallax, 1.45x scale for zero edge leaks */}
        <CameraLayer3D z={-300} scale={1.45}>
          <AbsoluteFill>{backgroundLayer}</AbsoluteFill>
        </CameraLayer3D>

        {/* Layer 1: Mid-back ambient overlays, particles, glow blobs */}
        {ambientLayer && (
          <CameraLayer3D z={-80} scale={1.06}>
            <AbsoluteFill>{ambientLayer}</AbsoluteFill>
          </CameraLayer3D>
        )}

        {/* Layer 2: Razor-sharp hero UI / character / device portal */}
        <CameraLayer3D z={0} scale={1.0}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            {heroLayer}
          </AbsoluteFill>
        </CameraLayer3D>

        {/* Layer 3: Fastest foreground parallax badges / flares */}
        {foregroundLayer && (
          <CameraLayer3D z={140} scale={0.94}>
            <AbsoluteFill>{foregroundLayer}</AbsoluteFill>
          </CameraLayer3D>
        )}
      </NullCamera3D>
    </AbsoluteFill>
  );
};

export default MultiLayer3DStage;
