import rawCatalog from "./catalog-config.json";
import type {
  CatalogConfig,
  MotorcycleConfig,
  PartColorVariant,
  PartOption,
  PartSlotConfig,
  PartSlotId,
  SelectedPartsMap,
} from "@/types/configurator";

export const catalogConfig = rawCatalog as CatalogConfig;

const bikeByIdMap = new Map<string, MotorcycleConfig>(
  catalogConfig.motorcycles.map((bike) => [bike.id, bike]),
);

export interface SkuCatalogMeta {
  sku: string;
  bikeId: string;
  bikeName: string;
  slotId: PartSlotId;
  slotLabel: string;
  optionName: string;
  colorName: string;
  displayName: string;
  defaultPrice: number;
  isPair: boolean;
}

const skuMetaMap = new Map<string, SkuCatalogMeta>();

for (const bike of catalogConfig.motorcycles) {
  for (const slot of bike.slots) {
    for (const option of slot.options) {
      for (const color of option.colors) {
        skuMetaMap.set(color.sku, {
          sku: color.sku,
          bikeId: bike.id,
          bikeName: bike.name,
          slotId: slot.id,
          slotLabel: slot.label,
          optionName: option.name,
          colorName: color.name,
          displayName: `${option.name} (${bike.name}) - ${color.name}`,
          defaultPrice: color.defaultPrice,
          isPair: slot.isPair,
        });
      }
    }
  }
}

export function getMotorcycleById(bikeId: string): MotorcycleConfig {
  return (
    bikeByIdMap.get(bikeId) ??
    bikeByIdMap.get(catalogConfig.defaultBikeId) ??
    catalogConfig.motorcycles[0]
  );
}

export function getAllSkusForBike(bike: MotorcycleConfig): string[] {
  const skus: string[] = [];
  for (const slot of bike.slots) {
    for (const option of slot.options) {
      for (const color of option.colors) {
        skus.push(color.sku);
      }
    }
  }
  return skus;
}

export function getSkuMeta(sku: string): SkuCatalogMeta | undefined {
  return skuMetaMap.get(sku);
}

export function getAllCatalogSkus(): SkuCatalogMeta[] {
  return Array.from(skuMetaMap.values());
}

export function createStockSelectionForBike(
  bike: MotorcycleConfig,
): SelectedPartsMap {
  const selection: SelectedPartsMap = {};
  for (const slot of bike.slots) {
    const stockOption = slot.options.find((opt) => opt.isStock) ?? slot.options[0];
    if (stockOption) {
      selection[slot.id] = {
        optionId: stockOption.id,
        colorId: stockOption.colors[0]?.id ?? null,
      };
    }
  }
  return selection;
}

export function findOptionAndColor(
  slot: PartSlotConfig,
  optionId: string | undefined,
  colorId: string | null | undefined,
): { option: PartOption; color: PartColorVariant | null } {
  const option =
    slot.options.find((o) => o.id === optionId) ??
    slot.options.find((o) => o.isStock) ??
    slot.options[0];

  const color =
    option.colors.find((c) => c.id === colorId) ?? option.colors[0] ?? null;

  return { option, color };
}
