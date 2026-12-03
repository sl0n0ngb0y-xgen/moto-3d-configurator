"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { CameraPreset } from "@/types/configurator";

interface CameraRigProps {
  preset: CameraPreset;
  resetTick: number;
}

export function CameraRig({ preset, resetTick }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...preset.position));
  const desiredTarget = useRef(new THREE.Vector3(...preset.target));
  const isAnimating = useRef(true);

  useEffect(() => {
    desiredPos.current.set(
      preset.position[0],
      preset.position[1],
      preset.position[2],
    );
    desiredTarget.current.set(
      preset.target[0],
      preset.target[1],
      preset.target[2],
    );
    isAnimating.current = true;
  }, [
    preset.position[0],
    preset.position[1],
    preset.position[2],
    preset.target[0],
    preset.target[1],
    preset.target[2],
    resetTick,
  ]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isAnimating.current) return;

    const factor = 1 - Math.exp(-6.5 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, factor);
    controls.target.lerp(desiredTarget.current, factor);
    controls.update();

    const posDist = camera.position.distanceTo(desiredPos.current);
    const targetDist = controls.target.distanceTo(desiredTarget.current);
    if (posDist < 0.015 && targetDist < 0.015) {
      camera.position.copy(desiredPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.8}
      zoomSpeed={0.85}
      minDistance={1.3}
      maxDistance={4.8}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.485}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
