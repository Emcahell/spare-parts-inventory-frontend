import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints, parseSimpleList, SimpleEntity } from "@/lib/api";

export async function GET() {
  try {
    const data = await apiClient.get<unknown>(endpoints.suppliers.list());
    return NextResponse.json(parseSimpleList(data, "suppliers"));
  } catch {
    return NextResponse.json(
      { error: "Error al obtener los proveedores" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();
    if (!name)
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      );
    const supplier = await apiClient.post<SimpleEntity>(
      endpoints.suppliers.create(),
      { name }
    );
    return NextResponse.json(supplier, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al crear el proveedor" },
      { status: 500 }
    );
  }
}
