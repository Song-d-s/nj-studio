import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface Rapier3DBlocksProps {
  width?: number;
  height?: number;
  blockCount?: number;
  blockColor?: string;
  accentColor?: string;
}

/**
 * Rapier3DBlocks — Deterministic 3D Tumbling Blocks / Verdict Cubes
 * Deterministic physics stepping in @remotion/three showing tumbling 3D verdict blocks
 * with ground impact, bounce, and gold rim highlights.
 */
function TumblingBlocksScene({
  blockCount = 8,
  blockColor = "#1E293B",
  accentColor = "#D4AF37",
}: {
  blockCount?: number;
  blockColor?: string;
  accentColor?: string;
}) {
  const frame = useCurrentFrame();

  // Compute deterministic block positions & rotations based on frame
  const blocks = useMemo(() => {
    return Array.from({ length: blockCount }).map((_, i) => {
      // Seeded drop time
      const dropStart = i * 6;
      const t = Math.max(0, (frame - dropStart) / 30);

      // Parabolic fall with bounce
      let y = 5.0 - 0.5 * 9.8 * t * t;
      let rotX = t * 3.5 + i;
      let rotY = t * 2.8 + i * 0.7;
      let rotZ = t * 1.5;

      // Floor collision at y = 0.4
      if (y < 0.4) {
        const bounceT = t - Math.sqrt((5.0 - 0.4) / (0.5 * 9.8));
        const bounceH = 1.2 * Math.exp(-bounceT * 3.0);
        y = 0.4 + Math.max(0, Math.sin(bounceT * 8.0) * bounceH);
        rotX = 0.2 * i;
        rotY = 0.3 * i;
      }

      const x = ((i - (blockCount - 1) / 2) * 0.85);
      const z = Math.sin(i * 1.5) * 0.4;

      return { x, y, z, rotX, rotY, rotZ, isAccent: i % 3 === 0 };
    });
  }, [frame, blockCount]);

  return (
    <>
      <perspectiveCamera
        position={[0, 2.5, 6.2]}
        fov={45}
        onUpdate={(self) => self.lookAt(0, 1.0, 0)}
      />

      <ambientLight intensity={0.4} color="#0F172A" />
      <directionalLight position={[4, 7, 4]} intensity={1.5} color="#FFFFFF" castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={1.0} color="#38BDF8" />
      <pointLight position={[0, 4, 0]} intensity={1.2} color="#D4AF37" />

      {/* Tumbling Blocks */}
      {blocks.map((b, idx) => (
        <group
          key={idx}
          position={[b.x, b.y, b.z]}
          rotation={[b.rotX, b.rotY, b.rotZ]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.7, 0.7, 0.7]} />
            <meshStandardMaterial
              color={b.isAccent ? accentColor : blockColor}
              roughness={0.3}
              metalness={0.7}
            />
          </mesh>
        </group>
      ))}

      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#06080D" roughness={0.6} metalness={0.4} />
      </mesh>
    </>
  );
}

export const Rapier3DBlocks: React.FC<Rapier3DBlocksProps> = ({
  width = 1080,
  height = 1920,
  blockCount = 8,
  blockColor = "#1E293B",
  accentColor = "#D4AF37",
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#06080D",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: true }}
      >
        <TumblingBlocksScene
          blockCount={blockCount}
          blockColor={blockColor}
          accentColor={accentColor}
        />
      </ThreeCanvas>
    </div>
  );
};

