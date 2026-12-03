"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/assets";
import type { DemoCartRecord } from "@/store/useConfiguratorStore";

const DEMO_CART_STORAGE_KEY = "moto_configurator_demo_cart_v1";

export default function DemoCartPage() {
  const [items, setItems] = useState<DemoCartRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DEMO_CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed as DemoCartRecord[]);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = (next: DemoCartRecord[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(DEMO_CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const removeSku = (sku: string) => {
    persist(items.filter((item) => item.sku !== sku));
  };

  const clearCart = () => {
    persist([]);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <main className="min-h-screen bg-[#f2f2ee] px-4 py-8 text-neutral-950">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/configurator"
            className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition-colors hover:bg-neutral-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Configurator 3D</span>
          </Link>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-neutral-600 hover:text-[#d9381e]"
            >
              Kosongkan Keranjang
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
          <div className="border-b border-neutral-200 px-5 py-4">
            <h1 className="font-display text-xl font-bold text-neutral-950">
              Keranjang Belanja (Simulasi Toko Custom)
            </h1>
            <p className="mt-1 text-xs text-neutral-600">
              Halaman ini mensimulasikan keranjang e-commerce utama yang menerima
              SKU dari endpoint <code className="rounded bg-neutral-100 px-1 py-0.5">/api/cart/bulk-add</code>.
            </p>
          </div>

          {!hydrated ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              Memuat keranjang…
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-neutral-800">
                Keranjang masih kosong
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Pasang part variasi pada motor 3D lalu klik tombol masukkan ke
                keranjang.
              </p>
              <Link
                href="/configurator"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#d9381e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf2f18]"
              >
                Buka Configurator 3D
              </Link>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-neutral-200">
                {items.map((item) => (
                  <li
                    key={item.sku}
                    className="flex items-start justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-1 h-5 w-5 shrink-0 rounded-full border border-black/20"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-neutral-950">
                            {item.name}
                          </span>
                          {item.isPair && (
                            <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                              1 Set Kiri-Kanan
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-neutral-600">
                          {item.bikeName} • {item.slotLabel} • {item.colorName}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-neutral-500">
                          SKU: <code>{item.sku}</code> • Qty: {item.qty}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-display text-sm font-bold tabular-nums text-neutral-950">
                        {formatRupiah(item.price * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSku(item.sku)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-5 py-4">
                <div>
                  <div className="text-xs text-neutral-600">
                    Total Estimasi Pembayaran
                  </div>
                  <div className="font-display text-xl font-bold tabular-nums text-neutral-950">
                    {formatRupiah(subtotal)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    alert(
                      "Checkout ditangani oleh halaman checkout bawaan web e-commerce custom (sesuai PRD Section 2.2).",
                    )
                  }
                  className="rounded-xl bg-[#111315] px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                >
                  Lanjut Checkout Toko
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
