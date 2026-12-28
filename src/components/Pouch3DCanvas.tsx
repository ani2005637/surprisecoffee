"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";

export type PouchViewPreset = "front" | "angle" | "back";

const VIEW_POSITIONS: Record<PouchViewPreset, [number, number, number]> = {
  front: [0, 0.12, 6.2],
  angle: [3.4, 0.52, 5.1],
  back: [0, 0.12, -6.2],
};

/**
 * Realistic inflated flat-bottom stand-up coffee pouch mesh:
 * tapered base, soft pillowed belly, pinched heat-sealed top edge, matte kraft sides.
 */
function buildSoftPouchGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1.66, 2.74, 0.56, 24, 34, 10);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = (y + 1.37) / 2.74; // 0 bottom -> 1 top
    const nx = Math.abs(x) / 0.83; // 0 center -> 1 side

    // Natural pouch silhouette: slightly narrower at bottom, gentle flare at zipper/top
    const widthProfile = 0.86 + ny * 0.16 - Math.pow(Math.max(0, ny - 0.88) / 0.12, 2) * 0.025;
    x *= widthProfile;

    // Soft puffed body pinched flat at the heat-sealed top crimp
    const topPinch = ny > 0.8 ? 1 - ((ny - 0.8) / 0.2) * 0.88 : 1;
    const belly = 0.78 + Math.sin(ny * Math.PI) * 0.36 * (1 - nx * nx * 0.55);
    const edgeRound = 1 - Math.pow(nx, 3.0) * 0.32;
    z *= topPinch * belly * edgeRound;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

function RealPouchMesh({
  sizeLabel,
  viewPreset,
}: {
  sizeLabel: "200 g" | "500 g";
  viewPreset?: PouchViewPreset;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isDraggingRef = useRef(false);
  const lerpTargetRef = useRef<THREE.Vector3 | null>(null);

  const frontPath =
    sizeLabel === "200 g" ? "/real/tex-200-front.png" : "/real/tex-500-front.png";
  const backPath =
    sizeLabel === "200 g" ? "/real/tex-200-back.png" : "/real/tex-500-back.png";

  const [rawFrontTex, rawBackTex] = useLoader(THREE.TextureLoader, [
    frontPath,
    backPath,
  ]);

  const geometry = useMemo(() => buildSoftPouchGeometry(), []);

  const { frontTex, backTex, materials } = useMemo(() => {
    const fTex = rawFrontTex.clone();
    fTex.colorSpace = THREE.SRGBColorSpace;
    fTex.anisotropy = 8;
    fTex.needsUpdate = true;

    const bTex = rawBackTex.clone();
    bTex.colorSpace = THREE.SRGBColorSpace;
    bTex.anisotropy = 8;
    bTex.needsUpdate = true;

    const kraftSide = new THREE.MeshStandardMaterial({
      color: "#CBA673",
      roughness: 0.76,
      metalness: 0.04,
    });
    const darkSeal = new THREE.MeshStandardMaterial({
      color: "#CBA673",
      roughness: 0.8,
      metalness: 0.02,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: fTex,
      roughness: 0.68,
      metalness: 0.03,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: bTex,
      roughness: 0.64,
      metalness: 0.04,
    });
    // BoxGeometry material order: +X, -X, +Y, -Y, +Z (front), -Z (back)
    return {
      frontTex: fTex,
      backTex: bTex,
      materials: [kraftSide, kraftSide, darkSeal, darkSeal, frontMat, backMat],
    };
  }, [rawFrontTex, rawBackTex]);

  useEffect(() => {
    if (!viewPreset) return;
    lerpTargetRef.current = new THREE.Vector3(...VIEW_POSITIONS[viewPreset]);
  }, [viewPreset]);

  useEffect(() => {
    return () => {
      frontTex.dispose();
      backTex.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [frontTex, backTex, materials]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (lerpTargetRef.current && controlsRef.current) {
      if (reduced) {
        state.camera.position.copy(lerpTargetRef.current);
        lerpTargetRef.current = null;
      } else {
        state.camera.position.lerp(lerpTargetRef.current, dt * 6);
        if (state.camera.position.distanceTo(lerpTargetRef.current) < 0.04) {
          lerpTargetRef.current = null;
        }
      }
      controlsRef.current.update();
    }

    // Gentle idle turn when visitor isn't dragging
    if (groupRef.current && !isDraggingRef.current && !reduced && !lerpTargetRef.current) {
      groupRef.current.rotation.y += dt * 0.28;
    }
  });

  return (
    <>
      <ambientLight intensity={0.78} color="#F7F1E6" />
      <directionalLight
        position={[-4.2, 5.2, 4.4]}
        intensity={1.65}
        color="#F7F1E6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[4.0, 2.8, -3.2]}
        intensity={0.95}
        color="#F7F1E6"
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#F7F1E6"
          scale={[6, 6, 1]}
          position={[-4, 3, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#F7F1E6"
          scale={[6, 5, 1]}
          position={[4, 2, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={0.7}
          color="#CBA673"
          scale={5}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      <group ref={groupRef} position={[0, 0.08, 0]}>
        <mesh
          geometry={geometry}
          material={materials}
          castShadow
          receiveShadow
        />
      </group>

      <ContactShadows
        position={[0, -1.36, 0]}
        opacity={0.3}
        scale={6.2}
        blur={2.5}
        far={3.5}
        color="#2B1A10"
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.58}
        onStart={() => {
          isDraggingRef.current = true;
          lerpTargetRef.current = null;
        }}
        onEnd={() => {
          isDraggingRef.current = false;
        }}
      />
    </>
  );
}

interface Pouch3DCanvasProps {
  sizeLabel?: "200 g" | "500 g";
  viewPreset?: PouchViewPreset;
}

export function Pouch3DCanvas({
  sizeLabel = "500 g",
  viewPreset,
}: Pouch3DCanvasProps) {
  return (
    <div
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`Interactive 3D Surprise Filter Coffee ${sizeLabel} pouch — drag to rotate 360 degrees`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: VIEW_POSITIONS.front, fov: 36, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        <RealPouchMesh sizeLabel={sizeLabel} viewPreset={viewPreset} />
      </Canvas>
    </div>
  );
}
