import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints, parseSimpleList, SimpleEntity } from "@/lib/api";

export async function GET() {
  try {
    const data = await apiClient.get<unknown>(endpoints.categories.list());
    return NextResponse.json(parseSimpleList(data, "categories"));
  } catch {
    return NextResponse.json(
      { error: "Error al obtener las categorías" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();
    if (!name)
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 },
      );
    const category = await apiClient.post<SimpleEntity>(
      endpoints.categories.create(),
      { name },
    );
    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al crear la categoría" },
      { status: 500 },
    );
  }
}
