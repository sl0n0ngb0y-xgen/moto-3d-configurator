import { create } from "zustand";
import {
  catalogConfig,
  createStockSelectionForBike,
  findOptionAndColor,
  getAllSkusForBike,
  getMotorcycleById,
} from "@/data/catalog";
import { STORE_API_BASE_URL } from "@/lib/assets";
import type {
  ActiveSummaryItem,
  BulkAddCartResponse,
  PartSlotId,
  SelectedPartsMap,
  SkuStatus,
  SkusStatusResponse,
} from "@/types/configurator";

const DEMO_CART_STORAGE_KEY = "moto_configurator_demo_cart_v1";

export interface DemoCartRecord {
  sku: string;
  name: string;
  bikeName: string;
  slotLabel: string;
  colorName: string;
  colorHex: string;
  price: number;
  qty: number;
  isPair: boolean;
}

interface ConfiguratorState {
  activeBikeId: string;
  selectedParts: SelectedPartsMap;
  activeSlotId: PartSlotId | null;
  cameraFocusSlotId: PartSlotId | null;
  cameraResetTick: number;
  pendingBikeSwitchId: string | null;

  skuStatusMap: Record<string, SkuStatus>;
  isLoadingSkus: boolean;
  skuError: string | null;

  isAddingToCart: boolean;
  cartResult: BulkAddCartResponse | null;
  cartError: string | null;
  cartItemCount: number;

  // Actions
  requestSwitchBike: (bikeId: string) => void;
  confirmSwitchBike: () => void;
  cancelSwitchBike: () => void;
  setActiveSlot: (slotId: PartSlotId | null) => void;
  selectPartOption: (slotId: PartSlotId, optionId: string) => void;
  selectPartColor: (slotId: PartSlotId, colorId: string) => void;
  resetToStock: () => void;
  triggerCameraReset: () => void;
  fetchSkusForActiveBike: () => Promise<void>;
  bulkAddToCart: () => Promise<void>;
  clearCartFeedback: () => void;
  hydrateCartCount: () => void;
}

const initialBike = getMotorcycleById(catalogConfig.defaultBikeId);

function readDemoCart(): DemoCartRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEMO_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DemoCartRecord[]) : [];
  } catch {
    return [];
  }
}

function saveDemoCart(items: DemoCartRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Abaikan jika storage penuh atau private browsing membatasi
  }
}

export function computeActiveSummaryItems(
  activeBikeId: string,
  selectedParts: SelectedPartsMap,
  skuStatusMap: Record<string, SkuStatus>,
): ActiveSummaryItem[] {
  const bike = getMotorcycleById(activeBikeId);
  const items: ActiveSummaryItem[] = [];

  for (const slot of bike.slots) {
    const current = selectedParts[slot.id];
    const { option, color } = findOptionAndColor(
      slot,
      current?.optionId,
      current?.colorId,
    );

    if (option.isStock || !color) continue;

    const liveStatus = skuStatusMap[color.sku];
    const price = liveStatus?.price ?? color.defaultPrice;
    const stock = liveStatus?.stock ?? 1;
    const isActive = liveStatus?.is_active ?? true;

    items.push({
      slotId: slot.id,
      slotLabel: slot.label,
      isPair: slot.isPair,
      optionId: option.id,
      optionName: option.name,
      colorId: color.id,
      colorName: color.name,
      colorHex: color.hex,
      finish: color.finish,
      sku: color.sku,
      price,
      stock,
      isOutOfStock: !isActive || stock <= 0,
    });
  }

  return items;
}

export const useConfiguratorStore = create<ConfiguratorState>((set, get) => ({
  activeBikeId: initialBike.id,
  selectedParts: createStockSelectionForBike(initialBike),
  activeSlotId: initialBike.slots[0]?.id ?? null,
  cameraFocusSlotId: null,
  cameraResetTick: 0,
  pendingBikeSwitchId: null,

  skuStatusMap: {},
  isLoadingSkus: false,
  skuError: null,

  isAddingToCart: false,
  cartResult: null,
  cartError: null,
  cartItemCount: 0,

  requestSwitchBike: (bikeId) => {
    const state = get();
    if (bikeId === state.activeBikeId) return;

    const activeItems = computeActiveSummaryItems(
      state.activeBikeId,
      state.selectedParts,
      state.skuStatusMap,
    );

    // PRD Section 3.1.3: Minta konfirmasi jika pengguna sudah memilih part variasi
    if (activeItems.length > 0) {
      set({ pendingBikeSwitchId: bikeId });
      return;
    }

    const nextBike = getMotorcycleById(bikeId);
    set({
      activeBikeId: nextBike.id,
      selectedParts: createStockSelectionForBike(nextBike),
      activeSlotId: nextBike.slots[0]?.id ?? null,
      cameraFocusSlotId: null,
      cameraResetTick: state.cameraResetTick + 1,
      pendingBikeSwitchId: null,
      cartResult: null,
      cartError: null,
    });
    void get().fetchSkusForActiveBike();
  },

  confirmSwitchBike: () => {
    const state = get();
    if (!state.pendingBikeSwitchId) return;
    const nextBike = getMotorcycleById(state.pendingBikeSwitchId);
    set({
      activeBikeId: nextBike.id,
      selectedParts: createStockSelectionForBike(nextBike),
      activeSlotId: nextBike.slots[0]?.id ?? null,
      cameraFocusSlotId: null,
      cameraResetTick: state.cameraResetTick + 1,
      pendingBikeSwitchId: null,
      cartResult: null,
      cartError: null,
    });
    void get().fetchSkusForActiveBike();
  },

  cancelSwitchBike: () => set({ pendingBikeSwitchId: null }),

  setActiveSlot: (slotId) =>
    set({ activeSlotId: slotId, cameraFocusSlotId: slotId }),

  selectPartOption: (slotId, optionId) => {
    const state = get();
    const bike = getMotorcycleById(state.activeBikeId);
    const slot = bike.slots.find((s) => s.id === slotId);
    if (!slot) return;

    const targetOption = slot.options.find((o) => o.id === optionId);
    if (!targetOption) return;

    const existingColorId = state.selectedParts[slotId]?.colorId;
    const matchingColor =
      targetOption.colors.find((c) => c.id === existingColorId) ??
      targetOption.colors[0] ??
      null;

    set({
      activeSlotId: slotId,
      selectedParts: {
        ...state.selectedParts,
        [slotId]: {
          optionId: targetOption.id,
          colorId: matchingColor?.id ?? null,
        },
      },
    });
  },

  selectPartColor: (slotId, colorId) => {
    const state = get();
    const bike = getMotorcycleById(state.activeBikeId);
    const slot = bike.slots.find((s) => s.id === slotId);
    if (!slot) return;

    const current = state.selectedParts[slotId];
    const currentOption = slot.options.find((o) => o.id === current?.optionId);

    // Jika sedang di part stock, otomatis pindah ke variasi pertama yang punya warna tersebut
    const targetOption =
      currentOption && !currentOption.isStock
        ? currentOption
        : slot.options.find((o) => !o.isStock && o.colors.some((c) => c.id === colorId)) ??
          slot.options.find((o) => !o.isStock);

    if (!targetOption) return;

    set({
      activeSlotId: slotId,
      selectedParts: {
        ...state.selectedParts,
        [slotId]: {
          optionId: targetOption.id,
          colorId,
        },
      },
    });
  },

  resetToStock: () => {
    const state = get();
    const bike = getMotorcycleById(state.activeBikeId);
    set({
      selectedParts: createStockSelectionForBike(bike),
      cameraFocusSlotId: null,
      cameraResetTick: state.cameraResetTick + 1,
    });
  },

  triggerCameraReset: () =>
    set((state) => ({
      cameraFocusSlotId: null,
      cameraResetTick: state.cameraResetTick + 1,
    })),

  fetchSkusForActiveBike: async () => {
    const state = get();
    const bike = getMotorcycleById(state.activeBikeId);
    const skus = getAllSkusForBike(bike);
    if (skus.length === 0) return;

    set({ isLoadingSkus: true, skuError: null });
    try {
      const endpoint = `${STORE_API_BASE_URL}/api/configurator/skus-status`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skus }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as SkusStatusResponse;
      set((prev) => ({
        skuStatusMap: {
          ...prev.skuStatusMap,
          ...(data.skus ?? {}),
        },
        isLoadingSkus: false,
      }));
    } catch {
      set({
        isLoadingSkus: false,
        skuError:
          "Gagal menyinkronkan harga & stok terbaru. Menampilkan estimasi katalog.",
      });
    }
  },

  bulkAddToCart: async () => {
    const state = get();
    const bike = getMotorcycleById(state.activeBikeId);
    const summaryItems = computeActiveSummaryItems(
      state.activeBikeId,
      state.selectedParts,
      state.skuStatusMap,
    );

    if (summaryItems.length === 0) return;

    const availableItems = summaryItems.filter((item) => !item.isOutOfStock);
    const skippedLocally = summaryItems
      .filter((item) => item.isOutOfStock)
      .map((item) => ({
        sku: item.sku,
        name: `${item.optionName} - ${item.colorName}`,
      }));

    // PRD Section 3.5.4: Semua part terpilih stok habis
    if (availableItems.length === 0) {
      set({
        cartResult: {
          status: "empty",
          added_skus: [],
          skipped_out_of_stock: skippedLocally,
          cart_total_items: state.cartItemCount,
          cart_url: "/cart",
        },
        cartError: null,
      });
      return;
    }

    set({ isAddingToCart: true, cartError: null });
    try {
      const endpoint = `${STORE_API_BASE_URL}/api/cart/bulk-add`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: availableItems.map((item) => ({ sku: item.sku, qty: 1 })),
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const apiResponse = (await res.json()) as BulkAddCartResponse;

      // Gabungkan item yang sudah di-skip di client (Opsi A) + yang mungkin habis saat race-condition di server
      const combinedSkippedMap = new Map<string, { sku: string; name: string }>();
      for (const s of skippedLocally) combinedSkippedMap.set(s.sku, s);
      for (const s of apiResponse.skipped_out_of_stock) {
        combinedSkippedMap.set(s.sku, s);
      }
      const combinedSkipped = Array.from(combinedSkippedMap.values());

      // Sinkronkan demo cart lokal untuk halaman /cart
      const addedSet = new Set(apiResponse.added_skus);
      const existingCart = readDemoCart();
      const cartMap = new Map<string, DemoCartRecord>(
        existingCart.map((c) => [c.sku, c]),
      );

      for (const item of availableItems) {
        if (!addedSet.has(item.sku)) continue;
        const prev = cartMap.get(item.sku);
        if (prev) {
          cartMap.set(item.sku, { ...prev, qty: prev.qty + 1, price: item.price });
        } else {
          cartMap.set(item.sku, {
            sku: item.sku,
            name: item.optionName,
            bikeName: bike.name,
            slotLabel: item.slotLabel,
            colorName: item.colorName,
            colorHex: item.colorHex,
            price: item.price,
            qty: 1,
            isPair: item.isPair,
          });
        }
      }

      const nextCart = Array.from(cartMap.values());
      saveDemoCart(nextCart);
      const totalQty = nextCart.reduce((acc, item) => acc + item.qty, 0);

      const mergedStatus: BulkAddCartResponse["status"] =
        apiResponse.added_skus.length === 0
          ? "empty"
          : combinedSkipped.length > 0
            ? "partial_success"
            : "success";

      set({
        isAddingToCart: false,
        cartItemCount: totalQty,
        cartResult: {
          status: mergedStatus,
          added_skus: apiResponse.added_skus,
          skipped_out_of_stock: combinedSkipped,
          cart_total_items: totalQty,
          cart_url: apiResponse.cart_url || "/cart",
        },
      });
    } catch {
      set({
        isAddingToCart: false,
        cartError:
          "Koneksi ke layanan keranjang terganggu. Silakan coba beberapa saat lagi.",
      });
    }
  },

  clearCartFeedback: () => set({ cartResult: null, cartError: null }),

  hydrateCartCount: () => {
    const items = readDemoCart();
    const totalQty = items.reduce((acc, item) => acc + item.qty, 0);
    set({ cartItemCount: totalQty });
  },
}));
