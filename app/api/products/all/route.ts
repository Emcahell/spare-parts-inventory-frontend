import { NextResponse } from "next/server";
import { apiClient, endpoints, parseProductList } from "@/lib/api";
import {
  transformApiToProduct,
  ApiProduct,
} from "@/features/inventory/api/transformers";

export async function GET() {
  console.log("[API Products All] Fetching all products...");
  try {
    const data = await apiClient.get<ApiProduct>(endpoints.products.list());
    const products = parseProductList<ApiProduct>(data).map((p, i) =>
      transformApiToProduct(p, i)
    );
    console.log(`[API Products All] Found ${products.length} products`);
    return NextResponse.json(products);
  } catch (error) {
    console.error("[API Products All] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener los productos" },
      { status: 500 }
    );
  }
}
