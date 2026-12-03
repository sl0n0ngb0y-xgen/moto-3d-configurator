"use client";

import { Trash2, X } from "lucide-react";
import { formatRupiah } from "@/lib/assets";
import type { ActiveSummaryItem, PartSlotId } from "@/types/configurator";

interface SummaryListProps {
  items: ActiveSummaryItem[];
  onRemoveSlot: (slotId: PartSlotId) => void;
  onFocusSlot: (slotId: PartSlotId) => void;
}

export function SummaryItemsList({
  items,
  onRemoveSlot,
  onFocusSlot,
}: SummaryListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-4 py-5 text-center">
        <p className="text-sm font-medium text-neutral-700">
          Motor masih dalam kondisi standar
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Pilih part variasi dan warna di atas untuk melihat estimasi harga
          langsung.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200/80 rounded-xl border border-neutral-200 bg-white">
      {items.map((item) => (
        <li
          key={item.slotId}
          className="flex items-start justify-between gap-3 px-3.5 py-3"
        >
          <button
            type="button"
            onClick={() => onFocusSlot(item.slotId)}
            className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
          >
            <span
              className="mt-1 h-4 w-4 shrink-0 rounded-full border border-black/20 shadow-2xs"
              style={{ backgroundColor: item.colorHex }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-xs font-semibold text-neutral-900">
                  {item.optionName}
                </span>
                {item.isPair && (
                  <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                    Sepasang Kiri-Kanan
                  </span>
                )}
                {item.isOutOfStock && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                    Stok Habis
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-neutral-600">
                {item.slotLabel} • {item.colorName} (
                {item.finish === "matte"
                  ? "Matte"
                  : item.finish === "metallic"
                    ? "Metalik"
                    : "Glossy"}
                )
              </div>
              {item.isOutOfStock && (
                <div className="mt-0.5 text-[11px] font-medium text-amber-800">
                  Mode preview — tidak ikut masuk keranjang
                </div>
              )}
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`font-display text-xs font-bold tabular-nums ${
                item.isOutOfStock
                  ? "text-neutral-400 line-through"
                  : "text-neutral-950"
              }`}
            >
              {formatRupiah(item.price)}
            </span>
            <button
              type="button"
              onClick={() => onRemoveSlot(item.slotId)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
              aria-label={`Lepas ${item.slotLabel}`}
              title="Kembalikan ke standar"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

interface MobileSummarySheetProps {
  open: boolean;
  items: ActiveSummaryItem[];
  readyTotal: number;
  readyCount: number;
  oosCount: number;
  onClose: () => void;
  onRemoveSlot: (slotId: PartSlotId) => void;
  onFocusSlot: (slotId: PartSlotId) => void;
  onAddToCart: () => void;
  isAddingToCart: boolean;
}

export function MobileSummarySheet({
  open,
  items,
  readyTotal,
  readyCount,
  oosCount,
  onClose,
  onRemoveSlot,
  onFocusSlot,
  onAddToCart,
  isAddingToCart,
}: MobileSummarySheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-black/45 lg:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ringkasan part terpasang"
    >
      <div
        className="flex max-h-[80dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-neutral-950">
              Ringkasan Part Terpasang ({items.length})
            </h2>
            {oosCount > 0 && (
              <p className="text-xs text-amber-800">
                {oosCount} part stok habis tidak termasuk subtotal.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100"
            aria-label="Tutup ringkasan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="studio-scroll flex-1 overflow-y-auto px-4 py-3">
          <SummaryItemsList
            items={items}
            onRemoveSlot={onRemoveSlot}
            onFocusSlot={(slotId) => {
              onFocusSlot(slotId);
              onClose();
            }}
          />
        </div>

        <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3.5">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-xs font-medium text-neutral-600">
              Total Estimasi ({readyCount} part siap dibeli)
            </span>
            <span className="font-display text-lg font-bold tabular-nums text-neutral-950">
              {formatRupiah(readyTotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0 || isAddingToCart}
            onClick={() => {
              onClose();
              onAddToCart();
            }}
            className="w-full rounded-xl bg-[#d9381e] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#bf2f18] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
          >
            {isAddingToCart
              ? "Memasukkan ke Keranjang…"
              : "Masukkan semua part ke keranjang"}
          </button>
        </div>
      </div>
    </div>
  );
}
