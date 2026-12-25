import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";

export interface DocuPropBaseProps {
  t: number; // Clock in seconds (synced strictly to frame / fps)
  primaryColor?: string;
  secondaryColor?: string;
  inkColor?: string;
  surfaceColor?: string;
}

// ============================================================================
// 1. GlobeArc3D — Dark obsidian wireframe Earth + animated geodesic data arcs
// ============================================================================
export interface GlobeArcCoord {
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
  color?: string;
}

export interface GlobeArc3DProps extends DocuPropBaseProps {
  radius?: number;
  arcs?: GlobeArcCoord[];
}

function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

export const GlobeArc3D: React.FC<GlobeArc3DProps> = ({
  t,
  radius = 1.45,
  primaryColor = "#00E5FF",
  secondaryColor = "#FFD43B",
  arcs = [
    { fromLat: 37.4, fromLon: -122.1, toLat: 51.5, toLon: -0.1 },
    { fromLat: 38.9, fromLon: -77.0, toLat: 35.7, toLon: 139.7 },
    { fromLat: 28.6, fromLon: 77.2, toLat: 1.35, toLon: 103.8 },
  ],
}) => {
  const arcData = useMemo(() => {
    return arcs.map((a, idx) => {
      const p0 = latLonToVec3(a.fromLat, a.fromLon, radius);
      const p1 = latLonToVec3(a.toLat, a.toLon, radius);
      const mid = p0
        .clone()
        .add(p1)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(radius * 1.38);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const geo = new THREE.TubeGeometry(curve, 40, 0.022, 8, false);
      return { curve, geo, p0, p1, color: a.color ?? (idx % 2 === 0 ? primaryColor : secondaryColor) };
    });
  }, [arcs, radius, primaryColor, secondaryColor]);

  return (
    <group position={[0, 0.4, 0]} rotation={[0.18, t * 0.28, 0.06]}>
      {/* Dark obsidian core sphere */}
      <mesh>
        <sphereGeometry args={[radius * 0.985, 32, 32]} />
        <meshStandardMaterial color="#070A10" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Glowing wireframe globe shell */}
      <mesh>
        <sphereGeometry args={[radius, 22, 16]} />
        <meshBasicMaterial color={primaryColor} wireframe transparent opacity={0.28} />
      </mesh>
      {/* Orbital equatorial ring */}
      <mesh rotation={[Math.PI / 2.2, 0, t * 0.4]}>
        <torusGeometry args={[radius * 1.24, 0.012, 8, 72]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.45} />
      </mesh>

      {arcData.map((a, idx) => {
        const packetU = (t * 0.45 + idx * 0.31) % 1;
        const packetPos = a.curve.getPointAt(packetU);
        return (
          <group key={idx}>
            <mesh geometry={a.geo}>
              <meshStandardMaterial color={a.color} emissive={a.color} emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[a.p0.x, a.p0.y, a.p0.z]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color={a.color} />
            </mesh>
            <mesh position={[a.p1.x, a.p1.y, a.p1.z]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color={a.color} />
            </mesh>
            <mesh position={[packetPos.x, packetPos.y, packetPos.z]}>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// 2. TerrainNodeMap3D — Fern-style topographic wireframe terrain + pulsing nodes
// ============================================================================
export interface TerrainNodeItem {
  x: number;
  z: number;
  color?: string;
}

export interface TerrainNodeMap3DProps extends DocuPropBaseProps {
  nodes?: TerrainNodeItem[];
}

function terrainHeightAt(x: number, z: number): number {
  return (
    Math.sin(x * 1.15) * Math.cos(z * 1.05) * 0.42 +
    Math.sin(x * 2.1 + z * 1.4) * 0.16
  );
}

export const TerrainNodeMap3D: React.FC<TerrainNodeMap3DProps> = ({
  t,
  primaryColor = "#00E5FF",
  secondaryColor = "#F59E0B",
  nodes = [
    { x: -1.4, z: -0.9, color: "#00E5FF" },
    { x: 0.4, z: 0.3, color: "#F59E0B" },
    { x: 1.5, z: -0.6, color: "#00E5FF" },
    { x: -0.5, z: 1.2, color: "#FF2A55" },
  ],
}) => {
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(7.5, 6.5, 36, 32);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, terrainHeightAt(vx, vz));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group position={[0, -0.1, 0]} rotation={[0, Math.sin(t * 0.25) * 0.12, 0]}>
      {/* Overhead volumetric spotlight */}
      <spotLight position={[0, 6.2, 1.5]} angle={0.62} penumbra={0.7} intensity={3.2} color={primaryColor} />

      {/* Solid obsidian terrain base */}
      <mesh geometry={terrainGeo}>
        <meshStandardMaterial color="#0A101B" roughness={0.75} metalness={0.35} />
      </mesh>
      {/* Topographic glowing cyan wireframe skin */}
      <mesh geometry={terrainGeo} position={[0, 0.012, 0]}>
        <meshBasicMaterial color={primaryColor} wireframe transparent opacity={0.38} />
      </mesh>

      {/* Pulsing intelligence beacon nodes */}
      {nodes.map((n, idx) => {
        const yBase = terrainHeightAt(n.x, n.z);
        const col = n.color ?? (idx % 2 === 0 ? primaryColor : secondaryColor);
        const pulse = 1 + Math.sin(t * 4.5 + idx * 1.4) * 0.28;
        return (
          <group key={idx} position={[n.x, yBase, n.z]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.9, 10]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0.95, 0]} scale={[pulse, pulse, pulse]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshBasicMaterial color={col} />
            </mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pulse, pulse, 1]}>
              <ringGeometry args={[0.14, 0.21, 24]} />
              <meshBasicMaterial color={col} transparent opacity={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// 3. FloatingDevice3D — Beveled 3D phone/glass screen mapped to image texture
// ============================================================================
export interface FloatingDevice3DProps extends DocuPropBaseProps {
  screenImageSrc?: string;
  deviceWidth?: number;
  deviceHeight?: number;
}

export const FloatingDevice3D: React.FC<FloatingDevice3DProps> = ({
  t,
  screenImageSrc,
  deviceWidth = 2.0,
  deviceHeight = 3.4,
  primaryColor = "#38BDF8",
  secondaryColor = "#FFD43B",
}) => {
  const [screenTex, setScreenTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!screenImageSrc) return;
    let cancelled = false;
    const handle = delayRender(`FloatingDevice3D texture ${screenImageSrc}`);
    const loader = new THREE.TextureLoader();
    loader.load(
      screenImageSrc,
      (tex) => {
        if (cancelled) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        setScreenTex(tex);
        continueRender(handle);
      },
      undefined,
      () => {
        if (!cancelled) continueRender(handle);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [screenImageSrc]);

  const tiltY = Math.sin(t * 0.7) * 0.24 - 0.14;
  const tiltX = Math.cos(t * 0.5) * 0.08 - 0.06;

  return (
    <group position={[0, 0.65 + Math.sin(t * 1.4) * 0.08, 0]} rotation={[tiltX, tiltY, 0.03]}>
      {/* Metallic obsidian titanium chassis */}
      <mesh castShadow>
        <boxGeometry args={[deviceWidth + 0.16, deviceHeight + 0.16, 0.14]} />
        <meshStandardMaterial color="#111622" metalness={0.82} roughness={0.22} />
      </mesh>
      {/* Top 1px specular rim bar */}
      <mesh position={[0, (deviceHeight + 0.16) / 2, 0.01]}>
        <boxGeometry args={[deviceWidth + 0.14, 0.025, 0.15]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.42} />
      </mesh>
      {/* Emissive glass display plane */}
      <mesh position={[0, 0, 0.076]}>
        <planeGeometry args={[deviceWidth, deviceHeight]} />
        {screenTex ? (
          <meshBasicMaterial map={screenTex} />
        ) : (
          <meshStandardMaterial
            color={primaryColor}
            emissive={primaryColor}
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.3}
          />
        )}
      </mesh>
      {/* Glowing frame accent halo */}
      <mesh position={[0, 0, -0.09]}>
        <planeGeometry args={[deviceWidth + 0.45, deviceHeight + 0.45]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.14} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 4. ExtrudedChart3D — Orbiting 3D bar + spline chart with peak marker
// ============================================================================
export interface ExtrudedChart3DProps extends DocuPropBaseProps {
  values?: number[]; // 0..100
}

export const ExtrudedChart3D: React.FC<ExtrudedChart3DProps> = ({
  t,
  values = [28, 46, 62, 79, 100],
  primaryColor = "#00E5FF",
  secondaryColor = "#FF2A55",
}) => {
  const curveGeo = useMemo(() => {
    const pts = values.map((v, idx) => {
      const x = (idx - (values.length - 1) / 2) * 0.85;
      const y = Math.max(0.2, (v / 100) * 2.5) + 0.25;
      return new THREE.Vector3(x, y, 0.35);
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 36, 0.04, 8, false);
  }, [values]);

  return (
    <group position={[0, -0.4, 0]} rotation={[0.05, Math.sin(t * 0.35) * 0.25, 0]}>
      {values.map((val, idx) => {
        const x = (idx - (values.length - 1) / 2) * 0.85;
        const grow = Math.max(0.05, Math.min(1, (t - idx * 0.12) / 0.65));
        const eased = 1 - Math.pow(1 - grow, 3);
        const h = Math.max(0.15, (val / 100) * 2.5 * eased);
        const col = idx === values.length - 1 ? secondaryColor : primaryColor;
        return (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <boxGeometry args={[0.48, h, 0.48]} />
              <meshStandardMaterial color={col} metalness={0.62} roughness={0.22} emissive={col} emissiveIntensity={0.32} />
            </mesh>
            {idx === values.length - 1 && (
              <mesh position={[0, h + 0.24, 0]}>
                <sphereGeometry args={[0.13, 14, 14]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            )}
          </group>
        );
      })}
      <mesh geometry={curveGeo}>
        <meshStandardMaterial color={secondaryColor} emissive={secondaryColor} emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 5. DocumentStack3D — Layered floating archival/SEC pages for Z fly-throughs
// ============================================================================
export interface DocumentStack3DProps extends DocuPropBaseProps {
  pageCount?: number;
}

export const DocumentStack3D: React.FC<DocumentStack3DProps> = ({
  t,
  pageCount = 5,
  primaryColor = "#D4AF37",
  secondaryColor = "#E63946",
}) => {
  return (
    <group position={[0, 0.4, 0]}>
      {Array.from({ length: pageCount }, (_, idx) => {
        const z = -idx * 1.15 + ((t * 0.45) % 1.0);
        const rx = (idx % 2 === 0 ? 1 : -1) * 0.08;
        const rz = (idx - 2) * 0.05 + Math.sin(t * 0.6 + idx) * 0.03;
        return (
          <group key={idx} position={[(idx - 2) * 0.22, idx * 0.14, z]} rotation={[rx, 0.1, rz]}>
            <mesh castShadow>
              <boxGeometry args={[2.1, 2.75, 0.035]} />
              <meshStandardMaterial color="#EFE9DA" roughness={0.78} metalness={0.05} />
            </mesh>
            {/* Header rule + highlight seal */}
            <mesh position={[0, 1.05, 0.022]}>
              <planeGeometry args={[1.65, 0.11]} />
              <meshBasicMaterial color={idx === 0 ? secondaryColor : primaryColor} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

