import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints } from "@/lib/api";
import { mockNegociantes } from "@/types";

// Tipo para la respuesta del backend
type ApiAlly = {
  id: number;
  cedula_rif: string;
  nombre: string;
  direccion: string;
  telefono: string;
  correo: string;
};

// Tipo para el frontend (Negociante)
type Ally = {
  id: string;
  nombre: string;
  tipo: string;
  cedulaRif: string;
  direccion: string;
  telefono: string;
  email: string;
};

// Transformar respuesta del backend al formato del frontend
function transformApiToAlly(ally: ApiAlly): Ally {
  return {
    id: String(ally.id),
    nombre: ally.nombre || "Sin nombre",
    tipo: "Aliado Comercial",
    cedulaRif: ally.cedula_rif || "",
    direccion: ally.direccion || "",
    telefono: ally.telefono || "",
    email: ally.correo || "",
  };
}

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id);

    try {
      const data = await apiClient.get<ApiAlly>(endpoints.allies.byId(numericId));
      return NextResponse.json(transformApiToAlly(data));
    } catch (error) {
      console.warn(
        "[API Ally] Backend endpoint unavailable. Using mock data.",
        error
      );

      const mockAlly = mockNegociantes.find((a) => a.id === id);
      if (!mockAlly) {
        return NextResponse.json(
          { error: "Aliado no encontrado" },
          { status: 404 }
        );
      }
      return NextResponse.json(mockAlly);
    }
  } catch (error) {
    console.error("[API Ally GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener el aliado" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id);
    const body = await request.json();

    // Transformar al formato del backend
    const backendBody = {
      cedula_rif: body.cedulaRif,
      nombre: body.nombre,
      direccion: body.direccion,
      telefono: body.telefono,
      correo: body.email,
    };

    const data = await apiClient.put<ApiAlly>(
      endpoints.allies.update(numericId),
      backendBody
    );
    return NextResponse.json(transformApiToAlly(data));
  } catch (error) {
    console.error("[API Ally PUT] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar el aliado" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id);

    await apiClient.delete(endpoints.allies.delete(numericId));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[API Ally DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar el aliado" },
      { status: 500 }
    );
  }
}
