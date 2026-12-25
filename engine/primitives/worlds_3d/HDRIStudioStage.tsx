import React, { useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface HDRIStudioStageProps {
  width?: number;
  height?: number;
  backgroundColor?: string;
  cameraDistance?: number;
  orbitSpeed?: number;
  children?: React.ReactNode;
}

/**
 * HDRIStudioStage — @remotion/three Studio Void Stage
 * Provides 3-point studio lighting (key, fill, rim), soft floor shadow receiver,
 * and deterministic frame-synced orbital camera rig.
 */
function StudioScene({
  cameraDistance = 5,
  orbitSpeed = 0.015,
  children,
}: {
  cameraDistance?: number;
  orbitSpeed?: number;
  children?: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  // Smooth orbital camera
  const angle = frame * orbitSpeed;
  const camX = Math.sin(angle) * cameraDistance;
  const camZ = Math.cos(angle) * cameraDistance;
  const camY = 1.8 + Math.sin(frame * 0.01) * 0.3;

  return (
    <>
      <perspectiveCamera
        ref={cameraRef}
        position={[camX, camY, camZ]}
        fov={45}
        onUpdate={(self) => self.lookAt(0, 0.5, 0)}
      />

      {/* 3-Point Studio Lighting */}
      <ambientLight intensity={0.4} color="#EDE8DC" />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.2}
        color="#FFFBF0"
        castShadow
      />
      <directionalLight
        position={[-4, 3, -3]}
        intensity={0.6}
        color="#38BDF8"
      />
      <pointLight position={[0, 4, -4]} intensity={0.8} color="#D4AF37" />

      {/* Center 3D Children or Default Hero Emblem */}
      {children || (
        <group position={[0, 0.8, 0]}>
          <mesh rotation={[frame * 0.02, frame * 0.03, 0]} castShadow>
            <octahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial
              color="#D4AF37"
              roughness={0.2}
              metalness={0.85}
              wireframe={false}
            />
          </mesh>
        </group>
      )}

      {/* Floor Shadow Receiver Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.35} />
      </mesh>
    </>
  );
}

export const HDRIStudioStage: React.FC<HDRIStudioStageProps> = ({
  width = 1080,
  height = 1920,
  backgroundColor = "#060709",
  cameraDistance = 4.5,
  orbitSpeed = 0.012,
  children,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor,
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <StudioScene
          cameraDistance={cameraDistance}
          orbitSpeed={orbitSpeed}
        >
          {children}
        </StudioScene>
      </ThreeCanvas>
    </div>
  );
};

