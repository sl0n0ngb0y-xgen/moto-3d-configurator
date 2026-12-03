"use client";

import { useEffect } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { catalogConfig, getMotorcycleById } from "@/data/catalog";
import type { BikeCategory, MotorcycleConfig } from "@/types/configurator";

const CATEGORY_ORDER: { key: BikeCategory; label: string }[] = [
  { key: "trail", label: "Trail" },
  { key: "matic", label: "Matic" },
  { key: "bebek", label: "Bebek" },
];

interface BikeSwitcherModalProps {
  open: boolean;
  activeBikeId: string;
  onSelectBike: (bikeId: string) => void;
  onClose: () => void;
}

export function BikeSwitcherModal({
  open,
  activeBikeId,
  onSelectBike,
  onClose,
}: BikeSwitcherModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const grouped = CATEGORY_ORDER.map((cat) => ({
    ...cat,
    bikes: catalogConfig.motorcycles.filter((b) => b.category === cat.key),
  })).filter((g) => g.bikes.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bike-switcher-title"
    >
      <div
        className="max-h-[85dvh] w-full max-w-lg overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h2
              id="bike-switcher-title"
              className="font-display text-lg font-bold tracking-tight text-neutral-950"
            >
              Pilih Model Motor
            </h2>
            <p className="text-xs text-neutral-600">
              Daftar part dan aturan pasangan otomatis menyesuaikan tipe motor.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
            aria-label="Tutup pemilih motor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="studio-scroll max-h-[65dvh] space-y-5 overflow-y-auto px-5 py-4">
          {grouped.map((group) => (
            <div key={group.key}>
              <h3 className="mb-2.5 text-xs font-semibold text-neutral-500">
                Kategori {group.label}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.bikes.map((bike: MotorcycleConfig) => {
                  const isActive = bike.id === activeBikeId;
                  return (
                    <button
                      key={bike.id}
                      type="button"
                      onClick={() => {
                        onSelectBike(bike.id);
                        onClose();
                      }}
                      className={`group flex items-start justify-between rounded-xl border p-3.5 text-left transition-all ${
                        isActive
                          ? "border-[#111315] bg-[#111315] text-white"
                          : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400 hover:bg-neutral-50"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-display text-sm font-bold leading-snug">
                          {bike.name}
                        </div>
                        <div
                          className={`mt-1 text-xs ${
                            isActive ? "text-neutral-300" : "text-neutral-500"
                          }`}
                        >
                          {bike.yearTag} • {bike.slots.length} slot part
                        </div>
                      </div>
                      {isActive && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#d9381e] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ConfirmBikeSwitchDialogProps {
  pendingBikeId: string | null;
  mountedCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmBikeSwitchDialog({
  pendingBikeId,
  mountedCount,
  onConfirm,
  onCancel,
}: ConfirmBikeSwitchDialogProps) {
  if (!pendingBikeId) return null;
  const targetBike = getMotorcycleById(pendingBikeId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-switch-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="confirm-switch-title"
              className="font-display text-base font-bold text-neutral-950"
            >
              Ganti ke {targetBike.name}?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              Kamu sudah memasang{" "}
              <strong className="font-semibold text-neutral-900">
                {mountedCount} part variasi
              </strong>{" "}
              pada motor saat ini. Mengganti model motor akan mereset pilihan
              part sementara.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-[#111315] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Ya, Ganti Motor
          </button>
        </div>
      </div>
    </div>
  );
}
