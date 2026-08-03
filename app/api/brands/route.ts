import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints, parseSimpleList, SimpleEntity } from "@/lib/api";

export async function GET() {
  try {
    const data = await apiClient.get<unknown>(endpoints.brands.list());
    return NextResponse.json(parseSimpleList(data, "brands"));
  } catch {
    return NextResponse.json(
      { error: "Error al obtener las marcas" },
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
    const brand = await apiClient.post<SimpleEntity>(
      endpoints.brands.create(),
      { name },
    );
    return NextResponse.json(brand, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al crear la marca" },
      { status: 500 },
    );
  }
}
