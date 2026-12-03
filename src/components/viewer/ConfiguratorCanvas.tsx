"use client";

import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import { getMotorcycleById } from "@/data/catalog";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";
import { CameraRig } from "./CameraRig";
import { MotorcycleAssembly } from "./MotorcycleAssembly";

export interface ConfiguratorCanvasHandle {
  captureScreenshot: () => void;
}

interface ConfiguratorCanvasProps {
  onAssetModeChange?: (mode: "glb" | "procedural") => void;
}

function StudioFloor() {
  return (
    <group position={[0, 0, 0]}>
      {/* Lantai studio halus */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.002, 0]}>
        <circleGeometry args={[7.5, 64]} />
        <meshStandardMaterial color="#ecece7" roughness={0.82} metalness={0.04} />
      </mesh>
      {/* Ring turntable subtle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[1.42, 1.445, 72]} />
        <meshBasicMaterial color="#d4d4cc" transparent opacity={0.85} />
      </mesh>
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.48}
        scale={6}
        blur={2.1}
        far={2.2}
        resolution={512}
        color="#181b20"
      />
    </group>
  );
}

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#f3f3ef]/80 backdrop-blur-xs">
      <div className="flex w-56 flex-col gap-2 rounded-xl border border-black/10 bg-white/95 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold text-neutral-800">
          <span>Memuat Model 3D</span>
          <span className="tabular-nums">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
          <div
            className="h-full rounded-full bg-[#d9381e] transition-all duration-200"
            style={{ width: `${Math.max(8, Math.round(progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export const ConfiguratorCanvas = forwardRef<
  ConfiguratorCanvasHandle,
  ConfiguratorCanvasProps
>(function ConfiguratorCanvas({ onAssetModeChange }, ref) {
  const activeBikeId = useConfiguratorStore((s) => s.activeBikeId);
  const selectedParts = useConfiguratorStore((s) => s.selectedParts);
  const cameraFocusSlotId = useConfiguratorStore((s) => s.cameraFocusSlotId);
  const cameraResetTick = useConfiguratorStore((s) => s.cameraResetTick);

  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  const bike = useMemo(() => getMotorcycleById(activeBikeId), [activeBikeId]);

  const activeCameraPreset = useMemo(() => {
    if (!cameraFocusSlotId) return bike.defaultCamera;
    const slot = bike.slots.find((s) => s.id === cameraFocusSlotId);
    return slot?.cameraPreset ?? bike.defaultCamera;
  }, [bike, cameraFocusSlotId]);

  useImperativeHandle(
    ref,
    () => ({
      captureScreenshot: () => {
        const renderer = glRef.current;
        if (!renderer) return;
        const dataUrl = renderer.domElement.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `konfigurasi-${bike.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      },
    }),
    [bike.id],
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f2f2ee]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: bike.defaultCamera.position,
          fov: 38,
          near: 0.1,
          far: 45,
        }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          setWebglReady(true);
        }}
      >
        <color attach="background" args={["#f2f2ee"]} />
        <fog attach="fog" args={["#f2f2ee", 7.5, 16]} />

        {/* Pencahayaan Studio Ringan & Realistis (PRD Section 6) */}
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[4.5, 6.5, 4.2]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={16}
          shadow-camera-left={-2.5}
          shadow-camera-right={2.5}
          shadow-camera-top={2.5}
          shadow-camera-bottom={-2.5}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[-4, 3.5, -3.5]}
          intensity={0.5}
          color="#dce9ff"
        />

        {/* Procedural Studio HDRI Environment (ringan, tanpa external file) */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffffff"
            position={[0, 5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6, 2.4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#fff8ee"
            position={[4.5, 2.2, 3.5]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[3.5, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#e3eeff"
            position={[-4.5, 2.5, -3]}
            rotation={[0, (Math.PI * 2) / 3, 0]}
            scale={[4, 2, 1]}
          />
          <Lightformer
            form="ring"
            intensity={0.7}
            color="#f5f5f0"
            position={[0, -2, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[8, 8, 1]}
          />
        </Environment>

        <MotorcycleAssembly
          bike={bike}
          selectedParts={selectedParts}
          onAssetModeChange={onAssetModeChange}
        />

        <StudioFloor />

        <CameraRig preset={activeCameraPreset} resetTick={cameraResetTick} />
      </Canvas>

      <LoadingOverlay />

      {!webglReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#f2f2ee]">
          <div className="flex items-center gap-2.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#d9381e]" />
            <span>Menyiapkan Studio 3D…</span>
          </div>
        </div>
      )}
    </div>
  );
});
