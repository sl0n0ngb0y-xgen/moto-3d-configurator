import { NextRequest, NextResponse } from "next/server";
import { getSkuMeta } from "@/data/catalog";
import { getMockSkuStatus } from "@/data/mock-inventory";
import type {
  BulkAddCartItem,
  BulkAddCartResponse,
  SkippedOutOfStockItem,
} from "@/types/configurator";

/**
 * Kontrak API PRD Section 4.2.2:
 * POST /api/cart/bulk-add
 * Request:  { "items": [{ "sku": "CRF-SHRD-BLK-SET", "qty": 1 }] }
 * Response: { status, added_skus, skipped_out_of_stock, cart_total_items, cart_url }
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { items?: unknown };
    if (!Array.isArray(body?.items)) {
      return NextResponse.json(
        { error: "Format items tidak valid." },
        { status: 400 },
      );
    }

    const items: BulkAddCartItem[] = body.items.filter(
      (item): item is BulkAddCartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as BulkAddCartItem).sku === "string" &&
        typeof (item as BulkAddCartItem).qty === "number" &&
        (item as BulkAddCartItem).qty > 0,
    );

    const addedSkus: string[] = [];
    const skippedOutOfStock: SkippedOutOfStockItem[] = [];

    for (const item of items) {
      const status = getMockSkuStatus(item.sku);
      const meta = getSkuMeta(item.sku);

      if (!status || !status.is_active || status.stock <= 0) {
        skippedOutOfStock.push({
          sku: item.sku,
          name: meta?.displayName ?? item.sku,
        });
        continue;
      }

      addedSkus.push(item.sku);
    }

    const responseStatus: BulkAddCartResponse["status"] =
      addedSkus.length === 0
        ? "empty"
        : skippedOutOfStock.length > 0
          ? "partial_success"
          : "success";

    const response: BulkAddCartResponse = {
      status: responseStatus,
      added_skus: addedSkus,
      skipped_out_of_stock: skippedOutOfStock,
      cart_total_items: addedSkus.length,
      cart_url: "/cart",
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses permintaan tambah ke keranjang." },
      { status: 400 },
    );
  }
}
