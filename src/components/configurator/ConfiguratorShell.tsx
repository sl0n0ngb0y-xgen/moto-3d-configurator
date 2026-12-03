"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Undo2,
} from "lucide-react";
import { findOptionAndColor, getMotorcycleById } from "@/data/catalog";
import { formatRupiah } from "@/lib/assets";
import {
  computeActiveSummaryItems,
  useConfiguratorStore,
} from "@/store/useConfiguratorStore";
import type { ConfiguratorCanvasHandle } from "@/components/viewer/ConfiguratorCanvas";
import {
  BikeSwitcherModal,
  ConfirmBikeSwitchDialog,
} from "./BikeSwitcherModal";
import { CartFeedbackModal } from "./CartFeedbackModal";
import { MobileSummarySheet, SummaryItemsList } from "./SummaryDrawer";

const ConfiguratorCanvas = dynamic(
  () =>
    import("@/components/viewer/ConfiguratorCanvas").then(
      (mod) => mod.ConfiguratorCanvas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#f2f2ee]">
        <div className="flex items-center gap-2.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-xs">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d9381e]" />
          <span>Memuat Canvas 3D…</span>
        </div>
      </div>
    ),
  },
);

export function ConfiguratorShell() {
  const activeBikeId = useConfiguratorStore((s) => s.activeBikeId);
  const selectedParts = useConfiguratorStore((s) => s.selectedParts);
  const activeSlotId = useConfiguratorStore((s) => s.activeSlotId);
  const pendingBikeSwitchId = useConfiguratorStore((s) => s.pendingBikeSwitchId);
  const skuStatusMap = useConfiguratorStore((s) => s.skuStatusMap);
  const isLoadingSkus = useConfiguratorStore((s) => s.isLoadingSkus);
  const skuError = useConfiguratorStore((s) => s.skuError);
  const isAddingToCart = useConfiguratorStore((s) => s.isAddingToCart);
  const cartResult = useConfiguratorStore((s) => s.cartResult);
  const cartError = useConfiguratorStore((s) => s.cartError);
  const cartItemCount = useConfiguratorStore((s) => s.cartItemCount);

  const requestSwitchBike = useConfiguratorStore((s) => s.requestSwitchBike);
  const confirmSwitchBike = useConfiguratorStore((s) => s.confirmSwitchBike);
  const cancelSwitchBike = useConfiguratorStore((s) => s.cancelSwitchBike);
  const setActiveSlot = useConfiguratorStore((s) => s.setActiveSlot);
  const selectPartOption = useConfiguratorStore((s) => s.selectPartOption);
  const selectPartColor = useConfiguratorStore((s) => s.selectPartColor);
  const resetToStock = useConfiguratorStore((s) => s.resetToStock);
  const triggerCameraReset = useConfiguratorStore((s) => s.triggerCameraReset);
  const fetchSkusForActiveBike = useConfiguratorStore(
    (s) => s.fetchSkusForActiveBike,
  );
  const bulkAddToCart = useConfiguratorStore((s) => s.bulkAddToCart);
  const clearCartFeedback = useConfiguratorStore((s) => s.clearCartFeedback);
  const hydrateCartCount = useConfiguratorStore((s) => s.hydrateCartCount);

  const canvasRef = useRef<ConfiguratorCanvasHandle | null>(null);
  const [bikeModalOpen, setBikeModalOpen] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [mobileDockCollapsed, setMobileDockCollapsed] = useState(false);
  const [desktopSummaryExpanded, setDesktopSummaryExpanded] = useState(true);
  const [assetMode, setAssetMode] = useState<"glb" | "procedural">("procedural");
  const [screenshotSaved, setScreenshotSaved] = useState(false);

  useEffect(() => {
    hydrateCartCount();
    void fetchSkusForActiveBike();
  }, [hydrateCartCount, fetchSkusForActiveBike]);

  const bike = useMemo(() => getMotorcycleById(activeBikeId), [activeBikeId]);

  const activeSlot = useMemo(() => {
    return (
      bike.slots.find((s) => s.id === activeSlotId) ?? bike.slots[0] ?? null
    );
  }, [bike, activeSlotId]);

  const summaryItems = useMemo(
    () => computeActiveSummaryItems(activeBikeId, selectedParts, skuStatusMap),
    [activeBikeId, selectedParts, skuStatusMap],
  );

  const readyItems = useMemo(
    () => summaryItems.filter((item) => !item.isOutOfStock),
    [summaryItems],
  );
  const oosCount = summaryItems.length - readyItems.length;
  const readyTotal = useMemo(
    () => readyItems.reduce((sum, item) => sum + item.price, 0),
    [readyItems],
  );

  const handleScreenshot = useCallback(() => {
    canvasRef.current?.captureScreenshot();
    setScreenshotSaved(true);
    window.setTimeout(() => setScreenshotSaved(false), 1800);
  }, []);

  const handleRemoveSlotToStock = useCallback(
    (slotId: (typeof bike.slots)[number]["id"]) => {
      const slot = bike.slots.find((s) => s.id === slotId);
      const stockOpt = slot?.options.find((o) => o.isStock);
      if (stockOpt) {
        selectPartOption(slotId, stockOpt.id);
      }
    },
    [bike, selectPartOption],
  );

  const currentSelection = activeSlot ? selectedParts[activeSlot.id] : undefined;
  const activeOptionAndColor = activeSlot
    ? findOptionAndColor(
        activeSlot,
        currentSelection?.optionId,
        currentSelection?.colorId,
      )
    : null;

  const activeColorIsOos = useMemo(() => {
    const color = activeOptionAndColor?.color;
    if (!color || activeOptionAndColor?.option.isStock) return false;
    const st = skuStatusMap[color.sku];
    return st !== undefined && (!st.is_active || st.stock <= 0);
  }, [activeOptionAndColor, skuStatusMap]);

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#f2f2ee] lg:flex-row">
      {/* ================= 3D VIEWPORT (Mobile flex-1 ~68-75% / Desktop kiri flex-1) ================= */}
      <section
        aria-label="Tampilan 3D Motor"
        className="relative min-h-0 w-full min-w-0 flex-1 lg:h-full"
      >
        <ConfiguratorCanvas
          ref={canvasRef}
          onAssetModeChange={setAssetMode}
        />

        {/* Floating Top Bar */}
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3 sm:p-4">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBikeModalOpen(true)}
              className="flex items-center gap-2.5 rounded-xl border border-black/10 bg-white/95 px-3 py-2 text-left shadow-sm backdrop-blur-xs transition-colors hover:border-black/25 hover:bg-white"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold leading-none text-neutral-950 sm:text-base">
                    {bike.name}
                  </span>
                  <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                    {bike.categoryLabel}
                  </span>
                </div>
                <div className="mt-0.5 hidden text-[11px] text-neutral-500 sm:block">
                  Ganti model motor
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-neutral-600" />
            </button>

            <span
              className="hidden items-center gap-1.5 rounded-full border border-black/8 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-neutral-700 backdrop-blur-xs md:inline-flex"
              title={
                assetMode === "glb"
                  ? "Memuat file .glb dari folder models/CDN"
                  : "File .glb belum ditemukan — memakai model 3D prosedural interaktif"
              }
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  assetMode === "glb" ? "bg-emerald-600" : "bg-amber-500"
                }`}
              />
              {assetMode === "glb" ? "Aset GLB Aktif" : "3D Preview Mode"}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-xl border border-black/10 bg-white/95 px-3 py-2 text-xs font-semibold text-neutral-900 shadow-sm backdrop-blur-xs transition-colors hover:border-black/25 hover:bg-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartItemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d9381e] px-1.5 text-[11px] font-bold tabular-nums text-white">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Floating Viewport Utility Buttons (Reset Kamera, Reset Standar, Screenshot) */}
        <div className="pointer-events-auto absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5 lg:bottom-4 lg:left-4 lg:right-auto lg:top-auto lg:translate-y-0 lg:flex-row">
          <button
            type="button"
            onClick={triggerCameraReset}
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white/95 px-2.5 text-xs font-semibold text-neutral-800 shadow-sm backdrop-blur-xs transition-colors hover:border-black/25 hover:bg-white lg:px-3"
            title="Reset Kamera"
            aria-label="Reset Kamera"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden lg:inline">Reset Kamera</span>
          </button>

          <button
            type="button"
            onClick={resetToStock}
            disabled={summaryItems.length === 0}
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white/95 px-2.5 text-xs font-semibold text-neutral-800 shadow-sm backdrop-blur-xs transition-colors hover:border-black/25 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 lg:px-3"
            title="Reset ke Standar"
            aria-label="Reset ke Standar"
          >
            <Undo2 className="h-4 w-4" />
            <span className="hidden lg:inline">Reset Standar</span>
          </button>

          <button
            type="button"
            onClick={handleScreenshot}
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white/95 px-2.5 text-xs font-semibold text-neutral-800 shadow-sm backdrop-blur-xs transition-colors hover:border-black/25 hover:bg-white lg:px-3"
            title="Simpan Gambar (.png)"
            aria-label="Simpan Gambar"
          >
            {screenshotSaved ? (
              <Check className="h-4 w-4 text-emerald-700" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            <span className="hidden lg:inline">
              {screenshotSaved ? "Tersimpan" : "Simpan Gambar"}
            </span>
          </button>
        </div>

        {/* Subtle 360 Gesture Hint */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 z-10 lg:bottom-4 lg:left-auto lg:right-4">
          <div className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-neutral-600 backdrop-blur-xs">
            Geser 360° • Zoom untuk detail
          </div>
        </div>
      </section>

      {/* ================= CONTROL PANEL (Mobile compact dock / Desktop kanan 380px) ================= */}
      <aside className="flex w-full min-w-0 shrink-0 flex-col border-t border-neutral-200/90 bg-white shadow-[0_-4px_20px_rgba(17,19,21,0.06)] lg:h-full lg:w-[376px] lg:border-l lg:border-t-0 lg:shadow-none xl:w-[404px]">
        {/* Slot Category Tabs + Mobile Collapse Toggle */}
        <div className="flex items-center gap-2 border-b border-neutral-200/80 px-2.5 py-2 lg:px-4 lg:py-3">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
            {bike.slots.map((slot) => {
              const isActive = activeSlot?.id === slot.id;
              const slotSel = selectedParts[slot.id];
              const { option } = findOptionAndColor(
                slot,
                slotSel?.optionId,
                slotSel?.colorId,
              );
              const isCustomized = !option.isStock;

              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    setActiveSlot(slot.id);
                    if (mobileDockCollapsed) setMobileDockCollapsed(false);
                  }}
                  className={`relative flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all lg:px-3 lg:py-1.5 lg:text-xs ${
                    isActive
                      ? "bg-[#111315] text-white"
                      : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                  }`}
                >
                  <span>{slot.shortLabel}</span>
                  {isCustomized && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? "bg-[#f87171]" : "bg-[#d9381e]"
                      }`}
                      aria-label="Part variasi terpasang"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tombol perkecil/perluas dock khusus layar bawah (< lg) */}
          <button
            type="button"
            onClick={() => setMobileDockCollapsed((prev) => !prev)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 lg:hidden"
            aria-label={
              mobileDockCollapsed ? "Perluas panel part" : "Perkecil panel part"
            }
            title={
              mobileDockCollapsed ? "Perluas panel part" : "Perkecil panel part"
            }
          >
            {mobileDockCollapsed ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Part & Color Options: Mobile super-compact horizontal rows / Desktop scrollable sidebar */}
        <div
          className={`studio-scroll overflow-y-auto px-3 py-2 lg:flex-1 lg:px-4 lg:py-3.5 ${
            mobileDockCollapsed ? "hidden lg:block" : "max-h-[26dvh] lg:max-h-none"
          }`}
        >
          {skuError && (
            <div className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
              {skuError}
            </div>
          )}

          {activeSlot && activeOptionAndColor && (
            <div className="space-y-2 lg:space-y-4">
              {/* Header slot: 1 baris tipis di mobile, lengkap di desktop */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <h1 className="font-display text-xs font-bold text-neutral-950 lg:text-base">
                    {activeSlot.label}
                  </h1>
                  {activeSlot.isPair && (
                    <span className="inline-flex items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700 lg:text-[11px]">
                      <Layers className="h-2.5 w-2.5 text-[#d9381e] lg:h-3 lg:w-3" />
                      <span className="lg:hidden">Set Kiri-Kanan</span>
                      <span className="hidden lg:inline">
                        {activeSlot.pairNote ??
                          "Wajib sepasang Kiri & Kanan (1 SKU)"}
                      </span>
                    </span>
                  )}
                </div>

                {isLoadingSkus && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-neutral-500">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span className="hidden sm:inline">Sinkron…</span>
                  </span>
                )}
              </div>

              {/* Part Model Options: horizontal chip strip di < lg, stacked cards di >= lg */}
              <div>
                <div className="mb-1.5 hidden text-xs font-semibold text-neutral-600 lg:block">
                  Pilih Model Part
                </div>
                <div className="no-scrollbar flex items-stretch gap-1.5 overflow-x-auto pb-0.5 lg:grid lg:grid-cols-1 lg:gap-2 lg:overflow-visible lg:pb-0">
                  {activeSlot.options.map((opt) => {
                    const isSelected = activeOptionAndColor.option.id === opt.id;
                    const firstSku = opt.colors[0]?.sku;
                    const basePrice = firstSku
                      ? (skuStatusMap[firstSku]?.price ??
                        opt.colors[0].defaultPrice)
                      : 0;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => selectPartOption(activeSlot.id, opt.id)}
                        className={`flex shrink-0 items-center justify-between gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-all lg:w-full lg:rounded-xl lg:px-3 lg:py-2 ${
                          isSelected
                            ? "border-[#111315] bg-neutral-950/[0.04] ring-1 ring-[#111315]"
                            : "border-neutral-200 bg-white hover:border-neutral-400"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="whitespace-nowrap text-[11px] font-semibold text-neutral-950 lg:truncate lg:text-xs">
                              {opt.name}
                            </span>
                            {!opt.isStock && (
                              <Sparkles className="h-3 w-3 shrink-0 text-[#d9381e]" />
                            )}
                          </div>
                          {opt.subtitle && (
                            <p className="mt-0.5 hidden truncate text-[11px] text-neutral-500 lg:block">
                              {opt.subtitle}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          {opt.isStock ? (
                            <span className="text-[11px] font-medium text-neutral-500">
                              Standar
                            </span>
                          ) : (
                            <span className="font-display text-[11px] font-bold tabular-nums text-neutral-950 lg:text-xs">
                              {formatRupiah(basePrice)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color & Finish Swatches: horizontal compact pills di < lg, grid 2 kolom di >= lg */}
              {!activeOptionAndColor.option.isStock &&
                activeOptionAndColor.option.colors.length > 0 && (
                  <div>
                    <div className="mb-1.5 hidden items-center justify-between lg:flex">
                      <span className="text-xs font-semibold text-neutral-600">
                        Warna &amp; Finishing
                      </span>
                      {activeOptionAndColor.color && (
                        <span className="text-xs font-medium text-neutral-900">
                          {activeOptionAndColor.color.name}
                        </span>
                      )}
                    </div>

                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:grid lg:grid-cols-2 lg:gap-2 lg:overflow-visible lg:pb-0">
                      {activeOptionAndColor.option.colors.map((variant) => {
                        const isSelected =
                          activeOptionAndColor.color?.id === variant.id;
                        const status = skuStatusMap[variant.sku];
                        const price = status?.price ?? variant.defaultPrice;
                        const isOos =
                          status !== undefined &&
                          (!status.is_active || status.stock <= 0);

                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() =>
                              selectPartColor(activeSlot.id, variant.id)
                            }
                            className={`relative flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all lg:w-full lg:rounded-xl lg:p-2 ${
                              isSelected
                                ? "border-[#111315] bg-neutral-950/[0.04] ring-1 ring-[#111315]"
                                : "border-neutral-200 bg-white hover:border-neutral-400"
                            }`}
                          >
                            <span
                              className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-black/20 shadow-2xs lg:h-6 lg:w-6"
                              style={{ backgroundColor: variant.hex }}
                            >
                              {variant.secondaryHex && (
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-white/80"
                                  style={{
                                    backgroundColor: variant.secondaryHex,
                                  }}
                                />
                              )}
                            </span>

                            <div className="min-w-0 lg:flex-1">
                              <div className="whitespace-nowrap text-[11px] font-semibold text-neutral-950 lg:truncate lg:text-xs">
                                {variant.name}
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] font-medium text-neutral-500">
                                  {variant.finish === "matte"
                                    ? "Matte"
                                    : variant.finish === "metallic"
                                      ? "Metalik"
                                      : "Glossy"}
                                </span>
                                {isOos ? (
                                  <span className="rounded bg-amber-100 px-1 py-0.2 text-[9px] font-semibold text-amber-900 lg:px-1.5 lg:text-[10px]">
                                    Habis
                                  </span>
                                ) : (
                                  <span className="hidden font-display text-[11px] font-semibold tabular-nums text-neutral-800 lg:inline">
                                    {formatRupiah(price)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Info Mode Preview Opsi A jika warna aktif stok habis */}
                    {activeColorIsOos && (
                      <div className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-amber-950 lg:mt-2">
                        <strong>Stok Habis (Preview):</strong> Tetap tampil di
                        3D, otomatis dilewati saat masuk keranjang.
                      </div>
                    )}
                  </div>
                )}

              {/* Desktop Live Summary Section */}
              <div className="hidden border-t border-neutral-200 pt-3.5 lg:block">
                <button
                  type="button"
                  onClick={() => setDesktopSummaryExpanded((prev) => !prev)}
                  className="mb-2 flex w-full items-center justify-between text-left"
                >
                  <span className="text-xs font-bold text-neutral-900">
                    Ringkasan Part Terpasang ({summaryItems.length})
                  </span>
                  {desktopSummaryExpanded ? (
                    <ChevronUp className="h-4 w-4 text-neutral-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-neutral-500" />
                  )}
                </button>

                {desktopSummaryExpanded && (
                  <SummaryItemsList
                    items={summaryItems}
                    onRemoveSlot={handleRemoveSlotToStock}
                    onFocusSlot={setActiveSlot}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Slim Sticky Bottom Price Summary & Bulk Add-to-Cart CTA */}
        <div className="border-t border-neutral-200/90 bg-white px-3 py-2 lg:px-4 lg:py-3.5">
          <div className="flex items-center justify-between gap-2.5 lg:flex-col lg:items-stretch lg:gap-2.5">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left lg:pointer-events-none lg:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-600 lg:text-xs">
                  <span className="truncate">
                    {summaryItems.length === 0
                      ? "Standar (0 part)"
                      : `${readyItems.length} part siap beli`}
                  </span>
                  {oosCount > 0 && (
                    <span className="shrink-0 text-amber-800">
                      • {oosCount} habis
                    </span>
                  )}
                  <ChevronUp className="h-3.5 w-3.5 shrink-0 text-neutral-500 lg:hidden" />
                </div>
                <div className="font-display text-sm font-bold leading-tight tabular-nums text-neutral-950 lg:hidden">
                  {formatRupiah(readyTotal)}
                </div>
              </div>
              <span className="hidden font-display text-lg font-bold tabular-nums text-neutral-950 lg:inline">
                {formatRupiah(readyTotal)}
              </span>
            </button>

            <button
              type="button"
              disabled={summaryItems.length === 0 || isAddingToCart}
              onClick={() => void bulkAddToCart()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#d9381e] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#bf2f18] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 lg:w-full lg:rounded-xl lg:py-2.5 lg:text-sm"
            >
              {isAddingToCart ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin lg:h-4 lg:w-4" />
                  <span>Proses…</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  <span className="lg:hidden">Keranjang</span>
                  <span className="hidden lg:inline">
                    Masukkan semua part ke keranjang
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Modals & Sheets */}
      <BikeSwitcherModal
        open={bikeModalOpen}
        activeBikeId={activeBikeId}
        onSelectBike={requestSwitchBike}
        onClose={() => setBikeModalOpen(false)}
      />

      <ConfirmBikeSwitchDialog
        pendingBikeId={pendingBikeSwitchId}
        mountedCount={summaryItems.length}
        onConfirm={confirmSwitchBike}
        onCancel={cancelSwitchBike}
      />

      <MobileSummarySheet
        open={mobileSummaryOpen}
        items={summaryItems}
        readyTotal={readyTotal}
        readyCount={readyItems.length}
        oosCount={oosCount}
        onClose={() => setMobileSummaryOpen(false)}
        onRemoveSlot={handleRemoveSlotToStock}
        onFocusSlot={setActiveSlot}
        onAddToCart={() => void bulkAddToCart()}
        isAddingToCart={isAddingToCart}
      />

      <CartFeedbackModal
        result={cartResult}
        error={cartError}
        onClose={clearCartFeedback}
      />
    </div>
  );
}
