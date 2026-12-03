export type BikeCategory = "trail" | "matic" | "bebek";

export type PartSlotId =
  | "front_fender"
  | "headlamp"
  | "tail_fender"
  | "shroud"
  | "side_panel"
  | "shockbreaker";

export type MaterialFinish = "glossy" | "matte" | "metallic";

export type StandardMaterialName =
  | "MAT_PAINTABLE"
  | "MAT_SPRING"
  | "MAT_TUBE"
  | "MAT_STATIC";

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export interface PartColorVariant {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  finish: MaterialFinish;
  sku: string;
  defaultPrice: number;
}

export interface PartOption {
  id: string;
  name: string;
  subtitle?: string;
  isStock?: boolean;
  glbFile: string;
  placeholderStyle: "stock" | "v1" | "v2";
  colors: PartColorVariant[];
}

export interface PartSlotConfig {
  id: PartSlotId;
  label: string;
  shortLabel: string;
  isPair: boolean;
  pairNote?: string;
  cameraPreset: CameraPreset;
  options: PartOption[];
}

export interface MotorcycleConfig {
  id: string;
  name: string;
  brand: string;
  category: BikeCategory;
  categoryLabel: string;
  yearTag: string;
  baseGlbFile: string;
  defaultCamera: CameraPreset;
  slots: PartSlotConfig[];
}

export interface CatalogConfig {
  version: string;
  defaultBikeId: string;
  motorcycles: MotorcycleConfig[];
}

export interface SelectedSlotState {
  optionId: string;
  colorId: string | null;
}

export type SelectedPartsMap = Partial<Record<PartSlotId, SelectedSlotState>>;

export interface SkuStatus {
  price: number;
  stock: number;
  is_active: boolean;
}

export interface SkusStatusResponse {
  skus: Record<string, SkuStatus>;
}

export interface BulkAddCartItem {
  sku: string;
  qty: number;
}

export interface SkippedOutOfStockItem {
  sku: string;
  name: string;
}

export interface BulkAddCartResponse {
  status: "success" | "partial_success" | "empty";
  added_skus: string[];
  skipped_out_of_stock: SkippedOutOfStockItem[];
  cart_total_items: number;
  cart_url: string;
}

export interface ActiveSummaryItem {
  slotId: PartSlotId;
  slotLabel: string;
  isPair: boolean;
  optionId: string;
  optionName: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  finish: MaterialFinish;
  sku: string;
  price: number;
  stock: number;
  isOutOfStock: boolean;
}
