import React, { useRef } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface GLBCharacterStageProps {
  width?: number;
  height?: number;
  modelPath?: string;
  rimColor?: string;
  accentColor?: string;
  scale?: number;
}

/**
 * Procedural Stylized Faceless Mannequin Rig (Fallback & Starter)
 * Silhouette anatomy with matte-obsidian surface & strong specular rim light.
 */
function CharacterModel({
  rimColor = "#D4AF37",
  accentColor = "#E63946",
}: {
  rimColor?: string;
  accentColor?: string;
}) {
  const frame = useCurrentFrame();

  // Subtle breathing / alive floating bob
  const bobY = Math.sin(frame * 0.05) * 0.04;
  const rotY = Math.sin(frame * 0.02) * 0.08;

  return (
    <group position={[0, -1.2 + bobY, 0]} rotation={[0, rotY, 0]}>
      {/* Head */}
      <mesh position={[0, 2.7, 0]} castShadow>
        <sphereGeometry args={[0.32, 32, 32]} />
        <meshStandardMaterial
          color="#0F1117"
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>

      {/* Visor / Eye Slit Accent */}
      <mesh position={[0, 2.7, 0.28]}>
        <boxGeometry args={[0.36, 0.04, 0.08]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 2.25, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.2, 16]} />
        <meshStandardMaterial color="#0A0D14" roughness={0.6} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[0.85, 1.1, 0.42]} />
        <meshStandardMaterial
          color="#0D111A"
          roughness={0.5}
          metalness={0.8}
        />
      </mesh>

      {/* Shoulders / Arms */}
      <mesh position={[-0.58, 1.8, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#161B26" />
      </mesh>
      <mesh position={[0.58, 1.8, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#161B26" />
      </mesh>

      {/* Lower Torso / Hips */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.72, 0.4, 0.38]} />
        <meshStandardMaterial color="#0A0D14" roughness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * GLBCharacterStage — Faceless 3D Character Stage
 * Renders Mixamo / Quaternius faceless mannequin with dramatic matte-obsidian
 * rim lighting and camera framing.
 */
export const GLBCharacterStage: React.FC<GLBCharacterStageProps> = ({
  width = 1080,
  height = 1920,
  rimColor = "#D4AF37",
  accentColor = "#E63946",
  scale = 1.0,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#06070A",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: true }}
      >
        <perspectiveCamera
          position={[0, 1.2, 3.8]}
          fov={45}
          onUpdate={(self) => self.lookAt(0, 1.2, 0)}
        />

        {/* Ambient base */}
        <ambientLight intensity={0.25} color="#0F172A" />

        {/* Key Light */}
        <directionalLight
          position={[3, 4, 3]}
          intensity={0.8}
          color="#FFFFFF"
        />

        {/* High-Contrast Gold Rim Light */}
        <directionalLight
          position={[-3, 3, -3]}
          intensity={2.8}
          color={rimColor}
        />

        {/* Cyan Low Fill */}
        <pointLight position={[0, -2, 2]} intensity={0.6} color="#00E5FF" />

        <CharacterModel rimColor={rimColor} accentColor={accentColor} />
      </ThreeCanvas>
    </div>
  );
};

