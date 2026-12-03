import * as THREE from "three";
import type { MaterialFinish } from "@/types/configurator";

const CDN_BASE = (process.env.NEXT_PUBLIC_ASSETS_CDN_URL ?? "").replace(
  /\/+$/,
  "",
);

export const DRACO_DECODER_PATH =
  process.env.NEXT_PUBLIC_DRACO_DECODER_PATH || "/draco/";

export const STORE_API_BASE_URL = (
  process.env.NEXT_PUBLIC_STORE_API_BASE_URL ?? ""
).replace(/\/+$/, "");

export function getModelAssetUrl(fileName: string): string {
  if (CDN_BASE) {
    return `${CDN_BASE}/${fileName}`;
  }
  return `/models/${fileName}`;
}

/**
 * Cache pengecekan keberadaan file .glb agar tidak mengulang HEAD request.
 */
const assetAvailabilityCache = new Map<string, Promise<boolean>>();

export function checkGlbAssetExists(fileName: string): Promise<boolean> {
  const url = getModelAssetUrl(fileName);
  const existing = assetAvailabilityCache.get(url);
  if (existing) {
    return existing;
  }

  const probe = fetch(url, { method: "HEAD" })
    .then((res) => {
      if (!res.ok) return false;
      const contentType = res.headers.get("content-type") ?? "";
      // Hindari false-positive ketika server mengembalikan halaman HTML 404/fallback
      return !contentType.includes("text/html");
    })
    .catch(() => false);

  assetAvailabilityCache.set(url, probe);
  return probe;
}

export function getPbrMaterialProps(finish: MaterialFinish): {
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
} {
  switch (finish) {
    case "matte":
      return {
        roughness: 0.72,
        metalness: 0.06,
        clearcoat: 0.08,
        clearcoatRoughness: 0.6,
      };
    case "metallic":
      return {
        roughness: 0.24,
        metalness: 0.78,
        clearcoat: 0.55,
        clearcoatRoughness: 0.16,
      };
    case "glossy":
    default:
      return {
        roughness: 0.18,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      };
  }
}

/**
 * Terapkan warna & finishing pada material standar SOP Section 5:
 * - MAT_PAINTABLE (bodi plastik utama)
 * - MAT_SPRING (per shockbreaker)
 * - MAT_TUBE (tabung shockbreaker)
 * - MAT_STATIC dibiarkan apa adanya.
 */
export function applyStandardMaterials(
  root: THREE.Object3D,
  primaryHex: string | null,
  secondaryHex: string | null | undefined,
  finish: MaterialFinish,
): void {
  if (!primaryHex) return;

  const pbr = getPbrMaterialProps(finish);
  const primaryColor = new THREE.Color(primaryHex);
  const tubeColor = new THREE.Color(secondaryHex ?? "#D4AF37");

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;

    const applyToMaterial = (mat: THREE.Material): THREE.Material => {
      const name = mat.name.toUpperCase();
      if (name === "MAT_STATIC") return mat;

      const isPaintable = name === "MAT_PAINTABLE" || name === "MAT_SPRING";
      const isTube = name === "MAT_TUBE";

      if (!isPaintable && !isTube) return mat;

      if (mat instanceof THREE.MeshPhysicalMaterial) {
        const cloned = mat.clone();
        cloned.color.copy(isTube ? tubeColor : primaryColor);
        cloned.roughness = isTube ? 0.2 : pbr.roughness;
        cloned.metalness = isTube ? 0.85 : pbr.metalness;
        cloned.clearcoat = isTube ? 0.45 : pbr.clearcoat;
        cloned.clearcoatRoughness = pbr.clearcoatRoughness;
        cloned.needsUpdate = true;
        return cloned;
      }

      if (mat instanceof THREE.MeshStandardMaterial) {
        const physical = new THREE.MeshPhysicalMaterial({
          name: mat.name,
          color: isTube ? tubeColor : primaryColor,
          roughness: isTube ? 0.2 : pbr.roughness,
          metalness: isTube ? 0.85 : pbr.metalness,
          clearcoat: isTube ? 0.45 : pbr.clearcoat,
          clearcoatRoughness: pbr.clearcoatRoughness,
          map: mat.map,
          normalMap: mat.normalMap,
          roughnessMap: mat.roughnessMap,
          metalnessMap: mat.metalnessMap,
          aoMap: mat.aoMap,
        });
        return physical;
      }

      return mat;
    };

    if (Array.isArray(node.material)) {
      node.material = node.material.map(applyToMaterial);
    } else if (node.material) {
      node.material = applyToMaterial(node.material);
    }
  });
}

/**
 * Manajemen memori WebGL (PRD Section 6):
 * Membersihkan geometry, material, dan texture dari GPU saat ganti motor atau melepas part.
 */
export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;

  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;

    if (obj.geometry && !disposedGeometries.has(obj.geometry)) {
      disposedGeometries.add(obj.geometry);
      obj.geometry.dispose();
    }

    const materials = Array.isArray(obj.material)
      ? obj.material
      : obj.material
        ? [obj.material]
        : [];

    for (const material of materials) {
      if (disposedMaterials.has(material)) continue;
      disposedMaterials.add(material);

      const matRecord = material as unknown as Record<string, unknown>;
      for (const value of Object.values(matRecord)) {
        if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
          disposedTextures.add(value);
          value.dispose();
        }
      }

      material.dispose();
    }
  });
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
