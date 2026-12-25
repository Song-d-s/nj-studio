import React from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface ArchivalDesk3DProps {
  width?: number;
  height?: number;
  documentTitle?: string;
}

/**
 * ArchivalDesk3D — @remotion/three Overhead PBR Flat-Lay Evidence Desk
 * Warm tungsten spotlight on textured tabletop with floating document plane
 * and gentle subtle floating bob.
 */
function ArchivalDeskScene({
  documentTitle = "CONFIDENTIAL // UNSEALED",
}: {
  documentTitle?: string;
}) {
  const frame = useCurrentFrame();

  // Floating bob for document
  const docBob = Math.sin(frame * 0.05) * 0.04;
  const docRot = Math.sin(frame * 0.03) * 0.02 - 0.05;

  return (
    <>
      <perspectiveCamera
        position={[0, 4.5, 1.8]}
        fov={40}
        onUpdate={(self) => self.lookAt(0, 0, 0)}
      />

      {/* Warm Tungsten Spotlight from Overhead-Right */}
      <spotLight
        position={[2.5, 5, 2]}
        angle={0.65}
        penumbra={0.8}
        intensity={2.2}
        color="#FDE68A"
        castShadow
      />
      {/* Soft Ambient Fill */}
      <ambientLight intensity={0.25} color="#451A03" />

      {/* Wooden Desktop Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial
          color="#29180E"
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>

      {/* Folder Base Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0.06]}
        position={[-0.1, 0.02, 0]}
        receiveShadow
        castShadow
      >
        <planeGeometry args={[2.2, 3.0]} />
        <meshStandardMaterial color="#92400E" roughness={0.8} />
      </mesh>

      {/* Floating White Document Sheet */}
      <mesh
        rotation={[-Math.PI / 2, 0, docRot]}
        position={[0, 0.12 + docBob, 0]}
        castShadow
      >
        <planeGeometry args={[1.8, 2.5]} />
        <meshStandardMaterial
          color="#EDE8DC"
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>
    </>
  );
}

export const ArchivalDesk3D: React.FC<ArchivalDesk3DProps> = ({
  width = 1080,
  height = 1920,
  documentTitle = "CONFIDENTIAL // UNSEALED",
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#180D06",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: true }}
      >
        <ArchivalDeskScene documentTitle={documentTitle} />
      </ThreeCanvas>
    </div>
  );
};

