"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, ShoppingBag, X } from "lucide-react";
import type { BulkAddCartResponse } from "@/types/configurator";

interface CartFeedbackModalProps {
  result: BulkAddCartResponse | null;
  error: string | null;
  onClose: () => void;
}

export function CartFeedbackModal({
  result,
  error,
  onClose,
}: CartFeedbackModalProps) {
  if (!result && !error) return null;

  const isError = Boolean(error);
  const isEmpty = result?.status === "empty";
  const isPartial = result?.status === "partial_success";
  const addedCount = result?.added_skus.length ?? 0;
  const skippedList = result?.skipped_out_of_stock ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-feedback-title"
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {isError || isEmpty ? (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <AlertCircle className="h-5 w-5" />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            )}

            <div>
              <h2
                id="cart-feedback-title"
                className="font-display text-base font-bold text-neutral-950"
              >
                {isError
                  ? "Gagal Memproses Keranjang"
                  : isEmpty
                    ? "Belum Ada Part Tersedia"
                    : isPartial
                      ? `${addedCount} Part Masuk Keranjang`
                      : `${addedCount} Part Berhasil Ditambahkan`}
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                {isError
                  ? error
                  : isEmpty
                    ? "Semua part variasi yang sedang terpasang saat ini stoknya sedang habis. Pilih warna lain yang tersedia untuk memasukkannya ke keranjang."
                    : isPartial
                      ? `${addedCount} part berhasil dimasukkan ke keranjang. ${skippedList.length} part berikut otomatis dilewati karena stok sedang habis:`
                      : "Seluruh part variasi yang terpasang di motor sudah masuk ke keranjang belanjamu."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {skippedList.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/75 p-3">
            <ul className="space-y-1.5 text-xs text-amber-950">
              {skippedList.map((item) => (
                <li
                  key={item.sku}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="shrink-0 rounded-md bg-amber-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-amber-950">
                    Stok Habis
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-100"
          >
            Lanjut Modifikasi
          </button>

          {!isError && !isEmpty && (
            <Link
              href={result?.cart_url ?? "/cart"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d9381e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#bf2f18]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Lihat Keranjang</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
