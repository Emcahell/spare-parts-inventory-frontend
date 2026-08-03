import { NextRequest, NextResponse } from "next/server";
import {
  apiClient,
  endpoints,
  parseProductList,
  hasPagination,
} from "@/lib/api";
import {
  transformApiToProduct,
  transformProductToApi,
  ApiProduct,
} from "@/features/inventory/api/transformers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;

    const data = await apiClient.get<unknown>(
      endpoints.products.list({ page, limit, search })
    );

    if (hasPagination<ApiProduct>(data)) {
      return NextResponse.json({
        data: parseProductList<ApiProduct>(data.data).map((p, i) =>
          transformApiToProduct(p, (page - 1) * limit + i)
        ),
        pagination: data.pagination,
      });
    }

    // Fallback: paginación manual
    const all = parseProductList<ApiProduct>(data);
    const filtered = search
      ? all.filter(
          (p) =>
            p.nombre.toLowerCase().includes(search.toLowerCase()) ||
            p.codigo_producto.toLowerCase().includes(search.toLowerCase())
        )
      : all;
    const startIndex = (page - 1) * limit;

    return NextResponse.json({
      data: filtered
        .slice(startIndex, startIndex + limit)
        .map((p, i) => transformApiToProduct(p, startIndex + i)),
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Error al obtener los productos" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const transformedBody = transformProductToApi(body);
    console.log("[API POST] Body recibido:", JSON.stringify(body, null, 2));
    console.log(
      "[API POST] Body transformado:",
      JSON.stringify(transformedBody, null, 2)
    );

    const data = await apiClient.post<ApiProduct>(
      endpoints.products.create(),
      transformedBody
    );
    return NextResponse.json(transformApiToProduct(data, 0), { status: 201 });
  } catch (error) {
    console.error("[API POST] Error completo:", error);
    return NextResponse.json(
      { error: "Error al crear el producto" },
      { status: 500 }
    );
  }
}
