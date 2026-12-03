import { NextRequest, NextResponse } from "next/server";
import { queryMockSkuStatuses } from "@/data/mock-inventory";

/**
 * Kontrak API PRD Section 4.2.1:
 * GET /api/configurator/skus-status?skus=CRF-SHRD-BLK-SET,CRF-FEND-RED
 * POST /api/configurator/skus-status  { "skus": ["CRF-SHRD-BLK-SET", ...] }
 */
export async function GET(request: NextRequest) {
  const skusParam = request.nextUrl.searchParams.get("skus");
  const skus = skusParam
    ? skusParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  const data = queryMockSkuStatuses(skus);
  return NextResponse.json({ skus: data });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { skus?: unknown };
    const skus = Array.isArray(body?.skus)
      ? body.skus.filter((s): s is string => typeof s === "string" && s.length > 0)
      : undefined;

    const data = queryMockSkuStatuses(skus);
    return NextResponse.json({ skus: data });
  } catch {
    return NextResponse.json(
      { error: "Payload tidak valid. Kirimkan JSON { skus: string[] }." },
      { status: 400 },
    );
  }
}
