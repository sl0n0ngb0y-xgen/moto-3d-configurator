"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { getPbrMaterialProps } from "@/lib/assets";
import type {
  BikeCategory,
  MaterialFinish,
  PartSlotId,
} from "@/types/configurator";

interface PaintProps {
  color: string;
  secondaryColor?: string;
  finish: MaterialFinish;
}

function usePlasticMaterial(color: string, finish: MaterialFinish) {
  const pbr = getPbrMaterialProps(finish);
  return {
    color,
    roughness: pbr.roughness,
    metalness: pbr.metalness,
    clearcoat: pbr.clearcoat,
    clearcoatRoughness: pbr.clearcoatRoughness,
  };
}

/**
 * Ban & velg realistis sederhana (proporsional untuk Trail vs Matic vs Bebek)
 */
function Wheel({
  position,
  radius,
  tube,
  rimColor = "#272A30",
  knobby = false,
}: {
  position: [number, number, number];
  radius: number;
  tube: number;
  rimColor?: string;
  knobby?: boolean;
}) {
  return (
    <group position={position}>
      {/* Ban karet */}
      <mesh castShadow receiveShadow>
        <torusGeometry args={[radius, tube, 20, 44]} />
        <meshStandardMaterial color="#191B1F" roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Velg */}
      <mesh castShadow>
        <torusGeometry args={[radius - tube * 0.72, tube * 0.34, 14, 36]} />
        <meshStandardMaterial color={rimColor} roughness={0.3} metalness={0.75} />
      </mesh>
      {/* Hub & disc brake */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, tube * 1.15, 20]} />
        <meshStandardMaterial color="#3A3F47" roughness={0.38} metalness={0.72} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, tube * 0.58]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.014, 28]} />
        <meshStandardMaterial color="#A3AAB5" roughness={0.25} metalness={0.88} />
      </mesh>
      {/* Jari-jari / palang */}
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <mesh
          key={idx}
          rotation={[0, 0, (idx * Math.PI) / 3]}
          castShadow
        >
          <boxGeometry
            args={[
              knobby ? 0.012 : 0.032,
              (radius - tube * 0.7) * 1.9,
              knobby ? 0.012 : 0.022,
            ]}
          />
          <meshStandardMaterial
            color={knobby ? "#9BA3AF" : rimColor}
            roughness={0.3}
            metalness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Per ulir shockbreaker (helical TubeGeometry) dengan cleanup memori WebGL otomatis.
 */
function HelicalSpring({
  height,
  radius,
  turns,
  wireRadius,
  color,
}: {
  height: number;
  radius: number;
  turns: number;
  wireRadius: number;
  color: string;
}) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const totalSteps = turns * 18;
    for (let i = 0; i <= totalSteps; i++) {
      const t = i / totalSteps;
      const angle = t * turns * Math.PI * 2;
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * radius,
          (t - 0.5) * height,
          Math.sin(angle) * radius,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, totalSteps, wireRadius, 8, false);
  }, [height, radius, turns, wireRadius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry} castShadow>
      <meshPhysicalMaterial
        name="MAT_SPRING"
        color={color}
        roughness={0.24}
        metalness={0.35}
        clearcoat={0.7}
      />
    </mesh>
  );
}

/**
 * Base Motorcycle (Rangka, Mesin, Ban, Stang, Jok, Knalpot — MAT_STATIC).
 * Origin (0,0,0) tepat di permukaan lantai tengah sumbu bawah motor (sesuai SOP).
 */
export function ProceduralBaseMotorcycle({
  category,
  bikeId,
}: {
  category: BikeCategory;
  bikeId: string;
}) {
  if (category === "trail") {
    const forkColor = bikeId === "crf150l" ? "#C59B38" : "#2D323A";
    const seatColor = bikeId === "crf150l" ? "#1B1D21" : "#181B1F";

    return (
      <group name={`${bikeId}_base`}>
        {/* Roda Depan (21") & Belakang (18") */}
        <Wheel position={[0.74, 0.37, 0]} radius={0.31} tube={0.06} knobby rimColor="#1E2126" />
        <Wheel position={[-0.72, 0.34, 0]} radius={0.275} tube={0.068} knobby rimColor="#1E2126" />

        {/* Upside-down Front Forks */}
        {[-0.085, 0.085].map((z) => (
          <group key={z} position={[0.6, 0.74, z]} rotation={[0, 0, 0.36]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.44, 16]} />
              <meshStandardMaterial color={forkColor} roughness={0.25} metalness={0.82} />
            </mesh>
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.017, 0.017, 0.38, 16]} />
              <meshStandardMaterial color="#D4D8DF" roughness={0.14} metalness={0.94} />
            </mesh>
          </group>
        ))}

        {/* Stang Motocross */}
        <group position={[0.45, 1.13, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.72, 14]} />
            <meshStandardMaterial color="#20242A" roughness={0.35} metalness={0.75} />
          </mesh>
          {[-0.31, 0.31].map((z) => (
            <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.13, 14]} />
              <meshStandardMaterial color="#131518" roughness={0.9} metalness={0.05} />
            </mesh>
          ))}
        </group>

        {/* Rangka Tengah & Mesin */}
        <mesh position={[0.16, 0.74, 0]} rotation={[0, 0, -0.42]} castShadow>
          <boxGeometry args={[0.64, 0.075, 0.12]} />
          <meshStandardMaterial color="#252930" roughness={0.45} metalness={0.6} />
        </mesh>
        <mesh position={[0.04, 0.5, 0]} castShadow>
          <boxGeometry args={[0.38, 0.34, 0.24]} />
          <meshStandardMaterial color="#3A4049" roughness={0.42} metalness={0.72} />
        </mesh>
        {/* Blok silinder */}
        <mesh position={[0.12, 0.64, 0]} rotation={[0, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.095, 0.105, 0.22, 16]} />
          <meshStandardMaterial color="#58606D" roughness={0.36} metalness={0.78} />
        </mesh>

        {/* Swingarm belakang */}
        {[-0.1, 0.1].map((z) => (
          <mesh key={z} position={[-0.4, 0.39, z]} rotation={[0, 0, 0.16]} castShadow>
            <boxGeometry args={[0.66, 0.065, 0.036]} />
            <meshStandardMaterial color="#9BA3B0" roughness={0.3} metalness={0.82} />
          </mesh>
        ))}

        {/* Monoshock tengah trail */}
        <group position={[-0.16, 0.6, 0]} rotation={[0, 0, -0.35]}>
          <HelicalSpring height={0.28} radius={0.038} turns={7} wireRadius={0.008} color="#DC2626" />
        </group>

        {/* Tangki & Jok Panjang Trail */}
        <mesh position={[0.26, 0.94, 0]} rotation={[0, 0, -0.18]} castShadow>
          <boxGeometry args={[0.38, 0.18, 0.2]} />
          <meshStandardMaterial color="#23272E" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[-0.2, 0.91, 0]} rotation={[0, 0, 0.08]} castShadow>
          <boxGeometry args={[0.76, 0.11, 0.18]} />
          <meshStandardMaterial color={seatColor} roughness={0.82} metalness={0.04} />
        </mesh>

        {/* Knalpot tinggi */}
        <mesh position={[-0.42, 0.72, -0.14]} rotation={[0, 0, 0.22]} castShadow>
          <cylinderGeometry args={[0.044, 0.038, 0.56, 16]} />
          <meshStandardMaterial color="#B5BDC9" roughness={0.22} metalness={0.88} />
        </mesh>
      </group>
    );
  }

  if (category === "matic") {
    const isMaxi = bikeId === "nmax";
    const scaleX = isMaxi ? 1.05 : bikeId === "vario" ? 0.98 : 0.92;
    const bodyBaseColor =
      bikeId === "nmax" ? "#262A32" : bikeId === "vario" ? "#22262C" : "#282D34";

    return (
      <group name={`${bikeId}_base`} scale={[scaleX, 1, 1]}>
        {/* Ban Depan & Belakang (13" / 14") */}
        <Wheel position={[0.64, 0.27, 0]} radius={0.21} tube={0.068} rimColor="#25282E" />
        <Wheel position={[-0.62, 0.27, 0]} radius={0.205} tube={0.075} rimColor="#25282E" />

        {/* Telescopic Front Fork */}
        {[-0.075, 0.075].map((z) => (
          <mesh key={z} position={[0.57, 0.5, z]} rotation={[0, 0, 0.28]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 14]} />
            <meshStandardMaterial color="#A8B0BC" roughness={0.2} metalness={0.86} />
          </mesh>
        ))}

        {/* Floorboard / Dek kaki */}
        <mesh position={[0.06, 0.27, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.08, 0.34]} />
          <meshStandardMaterial color="#1B1E23" roughness={0.8} metalness={0.08} />
        </mesh>

        {/* Bodi Belakang & CVT */}
        <mesh position={[-0.36, 0.56, 0]} rotation={[0, 0, 0.08]} castShadow>
          <boxGeometry args={[0.78, 0.3, 0.36]} />
          <meshPhysicalMaterial
            color={bodyBaseColor}
            roughness={0.32}
            metalness={0.22}
            clearcoat={0.55}
          />
        </mesh>
        {/* Box CVT kiri */}
        <mesh position={[-0.42, 0.3, 0.14]} castShadow>
          <boxGeometry args={[0.5, 0.14, 0.1]} />
          <meshStandardMaterial color="#3A3F48" roughness={0.45} metalness={0.65} />
        </mesh>
        {/* Knalpot kanan */}
        <mesh position={[-0.44, 0.34, -0.19]} rotation={[0, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.052, 0.044, 0.5, 16]} />
          <meshStandardMaterial color="#23272D" roughness={0.45} metalness={0.55} />
        </mesh>

        {/* Leher tameng depan */}
        <mesh position={[0.45, 0.58, 0]} rotation={[0, 0, 0.24]} castShadow>
          <boxGeometry args={[0.24, 0.56, 0.32]} />
          <meshPhysicalMaterial
            color={bodyBaseColor}
            roughness={0.34}
            metalness={0.2}
            clearcoat={0.45}
          />
        </mesh>

        {/* Jok Lebar Matic */}
        <mesh position={[-0.28, 0.76, 0]} rotation={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.74, 0.14, 0.32]} />
          <meshStandardMaterial color="#181A1E" roughness={0.84} metalness={0.04} />
        </mesh>

        {/* Stang & Spion */}
        <mesh position={[0.43, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.64, 14]} />
          <meshStandardMaterial color="#1F2329" roughness={0.4} metalness={0.6} />
        </mesh>
      </group>
    );
  }

  // Bebek / Underbone
  return (
    <group name={`${bikeId}_base`}>
      {/* Ban 17" ramping */}
      <Wheel position={[0.66, 0.31, 0]} radius={0.26} tube={0.05} rimColor="#22262C" />
      <Wheel position={[-0.64, 0.31, 0]} radius={0.26} tube={0.055} rimColor="#22262C" />

      {/* Front Forks */}
      {[-0.068, 0.068].map((z) => (
        <mesh key={z} position={[0.57, 0.56, z]} rotation={[0, 0, 0.3]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.52, 14]} />
          <meshStandardMaterial color="#B0B8C4" roughness={0.2} metalness={0.86} />
        </mesh>
      ))}

      {/* Mesin horizontal bebek */}
      <mesh position={[0.14, 0.38, 0]} castShadow>
        <boxGeometry args={[0.4, 0.22, 0.22]} />
        <meshStandardMaterial color="#4A505A" roughness={0.4} metalness={0.72} />
      </mesh>
      {/* Sayap & bodi tengah underbone */}
      <mesh position={[0.38, 0.62, 0]} rotation={[0, 0, 0.26]} castShadow>
        <boxGeometry args={[0.2, 0.48, 0.3]} />
        <meshPhysicalMaterial color="#23272E" roughness={0.3} metalness={0.18} clearcoat={0.5} />
      </mesh>
      <mesh position={[-0.28, 0.63, 0]} rotation={[0, 0, 0.14]} castShadow>
        <boxGeometry args={[0.78, 0.22, 0.24]} />
        <meshPhysicalMaterial color="#23272E" roughness={0.3} metalness={0.18} clearcoat={0.5} />
      </mesh>

      {/* Swingarm & Knalpot */}
      {[-0.085, 0.085].map((z) => (
        <mesh key={z} position={[-0.36, 0.33, z]} castShadow>
          <boxGeometry args={[0.58, 0.05, 0.03]} />
          <meshStandardMaterial color="#262A30" roughness={0.45} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[-0.4, 0.36, -0.15]} rotation={[0, 0, 0.14]} castShadow>
        <cylinderGeometry args={[0.044, 0.036, 0.56, 16]} />
        <meshStandardMaterial color="#B5BDC9" roughness={0.2} metalness={0.88} />
      </mesh>

      {/* Jok & Stang */}
      <mesh position={[-0.26, 0.78, 0]} rotation={[0, 0, 0.06]} castShadow>
        <boxGeometry args={[0.72, 0.11, 0.24]} />
        <meshStandardMaterial color="#181A1E" roughness={0.85} metalness={0.04} />
      </mesh>
      <mesh position={[0.45, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.6, 14]} />
        <meshStandardMaterial color="#20242A" roughness={0.4} metalness={0.6} />
      </mesh>
    </group>
  );
}

interface ProceduralPartProps extends PaintProps {
  category: BikeCategory;
  bikeId: string;
  slotId: PartSlotId;
  styleVariant: "stock" | "v1" | "v2";
  isStock: boolean;
}

function getStockColorForBike(bikeId: string, slotId: PartSlotId): string {
  if (slotId === "shockbreaker") return "#2B2F36";
  if (bikeId === "crf150l") return slotId === "side_panel" ? "#E8EAED" : "#B91C1C";
  if (bikeId === "klx150") return slotId === "side_panel" ? "#26292E" : "#3E841D";
  if (bikeId === "nmax") return "#2A2F38";
  if (bikeId === "vario") return "#23272F";
  if (bikeId === "beat") return "#2B313B";
  return "#262A31";
}

/**
 * Part Variasi Prosedural per Slot (Otomatis dipakai jika file .glb belum tersedia).
 * Mematuhi Pair Logic: Shroud & Side Panel otomatis merender Kiri (+Z) dan Kanan (-Z).
 */
export function ProceduralPartSlot({
  category,
  bikeId,
  slotId,
  styleVariant,
  isStock,
  color,
  secondaryColor,
  finish,
}: ProceduralPartProps) {
  const effectiveColor = isStock ? getStockColorForBike(bikeId, slotId) : color;
  const effectiveFinish: MaterialFinish = isStock ? "glossy" : finish;
  const matProps = usePlasticMaterial(effectiveColor, effectiveFinish);

  // ================= TRAIL PARTS =================
  if (category === "trail") {
    if (slotId === "front_fender") {
      const isSupermoto = styleVariant === "v2";
      const isPro = styleVariant === "v1";
      return (
        <group position={[0.74, isSupermoto ? 0.78 : 0.86, 0]}>
          <mesh
            rotation={[0, 0, isSupermoto ? -0.22 : -0.1]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[
                isSupermoto ? 0.36 : isPro ? 0.56 : 0.48,
                0.032,
                isSupermoto ? 0.15 : 0.135,
              ]}
            />
            <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
          </mesh>
          {/* Ujung melengkung aerodinamis */}
          <mesh
            position={[isSupermoto ? 0.17 : 0.25, -0.025, 0]}
            rotation={[0, 0, -0.35]}
            castShadow
          >
            <boxGeometry
              args={[isPro ? 0.18 : 0.13, 0.024, isSupermoto ? 0.13 : 0.11]}
            />
            <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
          </mesh>
        </group>
      );
    }

    if (slotId === "headlamp") {
      const isNumberPlate = styleVariant === "v2";
      const isEnduro = styleVariant === "v1";
      return (
        <group position={[0.59, 1.03, 0]} rotation={[0, 0, 0.34]}>
          <mesh castShadow receiveShadow>
            <boxGeometry
              args={[
                isEnduro ? 0.11 : 0.085,
                isNumberPlate ? 0.25 : 0.27,
                isEnduro ? 0.24 : 0.21,
              ]}
            />
            <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
          </mesh>
          {!isNumberPlate && (
            <mesh position={[0.056, -0.015, 0]}>
              <boxGeometry args={[0.015, isEnduro ? 0.12 : 0.14, 0.15]} />
              <meshPhysicalMaterial
                name="MAT_STATIC"
                color="#E5F1FF"
                emissive="#D9EBFF"
                emissiveIntensity={0.45}
                roughness={0.08}
                metalness={0.1}
                clearcoat={1}
              />
            </mesh>
          )}
          {isEnduro && (
            <mesh position={[0.02, 0.14, 0]} rotation={[0, 0, -0.25]} castShadow>
              <boxGeometry args={[0.06, 0.07, 0.18]} />
              <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
            </mesh>
          )}
        </group>
      );
    }

    if (slotId === "shroud") {
      // WAJIB SEPASANG KIRI & KANAN (Pair Logic)
      const isV2 = styleVariant === "v2";
      const isV1 = styleVariant === "v1";
      return (
        <group name="trail_shroud_pair">
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[0.29, 0.85, side * 0.145]}
              rotation={[side * 0.12, side * -0.14, -0.34]}
            >
              <mesh castShadow receiveShadow>
                <boxGeometry
                  args={[
                    isV2 ? 0.46 : isV1 ? 0.44 : 0.38,
                    isV2 ? 0.2 : 0.18,
                    0.028,
                  ]}
                />
                <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
              </mesh>
              {(isV1 || isV2) && (
                <mesh
                  position={[0.14, -0.05, side * 0.018]}
                  rotation={[0, 0, 0.25]}
                  castShadow
                >
                  <boxGeometry args={[0.18, 0.08, 0.022]} />
                  <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
                </mesh>
              )}
              {/* Kisi ventilasi MAT_STATIC */}
              <mesh position={[0.06, 0.01, side * 0.015]}>
                <boxGeometry args={[0.14, 0.045, 0.012]} />
                <meshStandardMaterial
                  name="MAT_STATIC"
                  color="#181A1E"
                  roughness={0.75}
                />
              </mesh>
            </group>
          ))}
        </group>
      );
    }

    if (slotId === "side_panel") {
      // WAJIB SEPASANG KIRI & KANAN (Pair Logic)
      const isV1 = styleVariant === "v1";
      return (
        <group name="trail_side_panel_pair">
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[-0.31, 0.8, side * 0.13]}
              rotation={[0, side * 0.08, 0.18]}
            >
              <mesh castShadow receiveShadow>
                <boxGeometry args={[isV1 ? 0.46 : 0.4, 0.16, 0.026]} />
                <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
              </mesh>
              {isV1 && (
                <mesh position={[-0.14, -0.05, side * 0.012]} rotation={[0, 0, -0.25]}>
                  <boxGeometry args={[0.18, 0.06, 0.018]} />
                  <meshStandardMaterial name="MAT_STATIC" color="#1B1E23" roughness={0.7} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      );
    }

    if (slotId === "tail_fender") {
      const isV1 = styleVariant === "v1";
      return (
        <group position={[-0.76, 0.9, 0]} rotation={[0, 0, isV1 ? 0.2 : 0.14]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[isV1 ? 0.44 : 0.4, 0.032, 0.14]} />
            <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
          </mesh>
          {/* Stoplamp kecil */}
          <mesh position={[-0.2, -0.01, 0]}>
            <boxGeometry args={[0.03, 0.028, 0.09]} />
            <meshStandardMaterial
              name="MAT_STATIC"
              color="#DC2626"
              emissive="#B91C1C"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      );
    }
  }

  // ================= MATIC & BEBEK PARTS =================
  const isMatic = category === "matic";

  if (slotId === "headlamp") {
    const isSport = styleVariant === "v1";
    return (
      <group
        position={[isMatic ? 0.52 : 0.51, isMatic ? 0.87 : 0.93, 0]}
        rotation={[0, 0, 0.24]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry
            args={[
              isSport ? 0.18 : 0.15,
              isMatic ? 0.3 : 0.22,
              isMatic ? 0.34 : 0.28,
            ]}
          />
          <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
        </mesh>
        {/* Visor / Windscreen sport */}
        {isSport && (
          <mesh position={[-0.02, 0.18, 0]} rotation={[0, 0, -0.35]} castShadow>
            <boxGeometry args={[0.025, 0.16, isMatic ? 0.26 : 0.2]} />
            <meshPhysicalMaterial
              name="MAT_STATIC"
              color="#14181F"
              roughness={0.08}
              metalness={0.2}
              clearcoat={1}
              transparent
              opacity={0.82}
            />
          </mesh>
        )}
        {/* Lampu depan */}
        <mesh position={[0.09, -0.02, 0]}>
          <boxGeometry args={[0.02, 0.11, isMatic ? 0.24 : 0.18]} />
          <meshPhysicalMaterial
            name="MAT_STATIC"
            color="#E8F4FF"
            emissive="#D6EAFF"
            emissiveIntensity={0.5}
            roughness={0.06}
            clearcoat={1}
          />
        </mesh>
      </group>
    );
  }

  if (slotId === "front_fender") {
    const isSport = styleVariant === "v1";
    return (
      <group position={[isMatic ? 0.65 : 0.67, isMatic ? 0.47 : 0.54, 0]}>
        <mesh rotation={[0, 0, -0.22]} castShadow receiveShadow>
          <boxGeometry
            args={[isSport ? 0.36 : 0.32, 0.045, isMatic ? 0.18 : 0.14]}
          />
          <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
        </mesh>
        {isSport &&
          [-1, 1].map((side) => (
            <mesh
              key={side}
              position={[0.02, -0.03, side * (isMatic ? 0.095 : 0.075)]}
              rotation={[0, 0, -0.15]}
              castShadow
            >
              <boxGeometry args={[0.2, 0.06, 0.018]} />
              <meshPhysicalMaterial name="MAT_PAINTABLE" {...matProps} />
            </mesh>
          ))}
      </group>
    );
  }

  if (slotId === "shockbreaker") {
    const isDualShock = bikeId === "nmax" || category === "bebek";
    const sides = isDualShock ? [-0.145, 0.145] : [0.145];
    const hasSubtank = !isStock && styleVariant === "v1";
    const springHex = isStock ? "#2B3038" : color;
    const tubeHex = secondaryColor ?? "#D4AF37";

    return (
      <group name={`${bikeId}_shockbreaker`}>
        {sides.map((z) => (
          <group
            key={z}
            position={[-0.5, isMatic ? 0.45 : 0.48, z]}
            rotation={[0, 0, -0.22]}
          >
            {/* As damper krom (MAT_STATIC) */}
            <mesh castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.34, 14]} />
              <meshStandardMaterial
                name="MAT_STATIC"
                color="#D9DFE8"
                roughness={0.12}
                metalness={0.95}
              />
            </mesh>
            {/* Ulir per (MAT_SPRING) */}
            <HelicalSpring
              height={0.23}
              radius={0.031}
              turns={7}
              wireRadius={0.0075}
              color={springHex}
            />
            {/* Dudukan atas & bawah */}
            <mesh position={[0, 0.16, 0]} castShadow>
              <cylinderGeometry args={[0.024, 0.024, 0.036, 14]} />
              <meshStandardMaterial
                name="MAT_STATIC"
                color="#262A30"
                roughness={0.35}
                metalness={0.78}
              />
            </mesh>
            <mesh position={[0, -0.16, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.022, 0.036, 14]} />
              <meshStandardMaterial
                name="MAT_STATIC"
                color="#262A30"
                roughness={0.35}
                metalness={0.78}
              />
            </mesh>
            {/* Tabung Subtank Anodized (MAT_TUBE) */}
            {hasSubtank && (
              <mesh position={[-0.048, 0.075, 0]} castShadow>
                <cylinderGeometry args={[0.024, 0.024, 0.135, 16]} />
                <meshPhysicalMaterial
                  name="MAT_TUBE"
                  color={tubeHex}
                  roughness={0.2}
                  metalness={0.86}
                  clearcoat={0.5}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>
    );
  }

  return null;
}
