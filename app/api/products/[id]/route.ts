import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints } from "@/lib/api";
import {
  transformApiToProduct,
  transformProductToApi,
  ApiProduct,
} from "@/features/inventory/api/transformers";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const data = await apiClient.get<ApiProduct>(endpoints.products.byId(id));
    return NextResponse.json(transformApiToProduct(data, 0));
  } catch {
    return NextResponse.json(
      { error: "Producto no encontrado" },
      { status: 404 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const transformedBody = transformProductToApi(body);
    console.log("[API PUT] Body recibido:", JSON.stringify(body, null, 2));
    console.log(
      "[API PUT] Body transformado:",
      JSON.stringify(transformedBody, null, 2)
    );

    const data = await apiClient.put<ApiProduct>(
      endpoints.products.update(id),
      transformedBody
    );
    return NextResponse.json(transformApiToProduct(data, 0));
  } catch (error) {
    console.error("[API PUT] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar el producto" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await apiClient.delete(endpoints.products.delete(id));
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { error: "Error al eliminar el producto" },
      { status: 500 }
    );
  }
}
