import { getAllCatalogSkus } from "./catalog";
import type { SkuStatus } from "@/types/configurator";

/**
 * Simulasi database stok & harga toko custom (Backend Mock).
 * Beberapa SKU sengaja diset stock: 0 agar alur "Out-of-Stock Preview Mode (Opsi A)"
 * dan "partial_success" pada bulk add-to-cart langsung dapat diuji sesuai PRD.
 */
const OVERRIDE_INVENTORY: Record<string, Partial<SkuStatus>> = {
  // Contoh dari PRD Section 4.2:
  "CRF-FEND-RED": { price: 120000, stock: 0, is_active: true },
  "CRF-SHRD-BLK-SET": { price: 250000, stock: 12, is_active: true },
  "CRF-HEAD-WHT": { price: 185000, stock: 5, is_active: true },
  "CRF-SHRD-BLU-SET": { price: 255000, stock: 0, is_active: true },
  "CRF-SIDE-RED-SET": { price: 210000, stock: 0, is_active: true },

  // KLX 150
  "KLX-SHRD-WHT-SET": { price: 240000, stock: 0, is_active: true },
  "KLX-HEAD-ORG": { price: 185000, stock: 0, is_active: true },

  // Matic & Bebek
  "NMAX-SHCK-GLD": { price: 890000, stock: 0, is_active: true },
  "VAR-HEAD-RED": { price: 220000, stock: 0, is_active: true },
  "BEAT-SHCK-RED": { price: 485000, stock: 0, is_active: true },
  "BBK-SHCK-YLW": { price: 620000, stock: 0, is_active: true },
};

const inventoryMap = new Map<string, SkuStatus>();

for (const meta of getAllCatalogSkus()) {
  const override = OVERRIDE_INVENTORY[meta.sku];
  inventoryMap.set(meta.sku, {
    price: override?.price ?? meta.defaultPrice,
    stock: override?.stock ?? 9,
    is_active: override?.is_active ?? true,
  });
}

export function queryMockSkuStatuses(skus?: string[]): Record<string, SkuStatus> {
  const result: Record<string, SkuStatus> = {};
  const targetSkus =
    skus && skus.length > 0 ? skus : Array.from(inventoryMap.keys());

  for (const sku of targetSkus) {
    const found = inventoryMap.get(sku);
    if (found) {
      result[sku] = found;
    }
  }
  return result;
}

export function getMockSkuStatus(sku: string): SkuStatus | undefined {
  return inventoryMap.get(sku);
}
