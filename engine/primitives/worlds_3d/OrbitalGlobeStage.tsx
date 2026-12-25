import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface OrbitalGlobeStageProps {
  width?: number;
  height?: number;
  globeRadius?: number;
  globeColor?: string;
  arcColor?: string;
}

/**
 * OrbitalGlobeStage — @remotion/three Dotted Wireframe Earth Globe
 * Rotating 3D wireframe sphere with glowing spline arcs linking global coordinates.
 * Cleared Palette: Obsidian & Gold / Cyber HUD & Radar
 */
function GlobeScene({
  globeRadius = 2.0,
  globeColor = "#00E5FF",
  arcColor = "#D4AF37",
}: {
  globeRadius?: number;
  globeColor?: string;
  arcColor?: string;
}) {
  const frame = useCurrentFrame();

  // Globe rotation on Y-axis
  const rotY = frame * 0.012;

  // Generate arc curve linking 2 coordinates
  const curvePoints = useMemo(() => {
    const p1 = new THREE.Vector3(-1.4, 0.6, 1.2);
    const p2 = new THREE.Vector3(1.2, 0.4, 1.4);
    const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(globeRadius * 1.35);
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    return curve.getPoints(32);
  }, [globeRadius]);

  const arcGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(curvePoints);
  }, [curvePoints]);

  return (
    <>
      <perspectiveCamera
        position={[0, 0.4, 5.2]}
        fov={45}
        onUpdate={(self) => self.lookAt(0, 0, 0)}
      />

      <ambientLight intensity={0.4} color="#0F172A" />
      <pointLight position={[5, 4, 4]} intensity={1.5} color="#00E5FF" />
      <pointLight position={[-5, -4, -4]} intensity={0.8} color="#D4AF37" />

      {/* Rotating Globe Group */}
      <group rotation={[0.25, rotY, 0]}>
        {/* Core Wireframe Sphere */}
        <mesh>
          <sphereGeometry args={[globeRadius, 28, 28]} />
          <meshBasicMaterial
            color={globeColor}
            wireframe
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Inner Solid Dark Core */}
        <mesh>
          <sphereGeometry args={[globeRadius * 0.98, 24, 24]} />
          <meshStandardMaterial
            color="#04060A"
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>

        {/* Global Connection Arc */}
        <primitive object={new THREE.Line(arcGeometry, new THREE.LineBasicMaterial({ color: arcColor, linewidth: 2 }))} />

        {/* Node Pulses on Coordinates */}
        <mesh position={[-1.4, 0.6, 1.2]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#FF2A55" />
        </mesh>
        <mesh position={[1.2, 0.4, 1.4]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#D4AF37" />
        </mesh>
      </group>
    </>
  );
}

export const OrbitalGlobeStage: React.FC<OrbitalGlobeStageProps> = ({
  width = 1080,
  height = 1920,
  globeRadius = 2.0,
  globeColor = "#00E5FF",
  arcColor = "#D4AF37",
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#030407",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true }}
      >
        <GlobeScene
          globeRadius={globeRadius}
          globeColor={globeColor}
          arcColor={arcColor}
        />
      </ThreeCanvas>
    </div>
  );
};

