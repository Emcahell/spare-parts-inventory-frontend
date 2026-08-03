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
    tipo: "Aliado Comercial", // El backend no tiene tipo, asignamos por defecto
    cedulaRif: ally.cedula_rif || "",
    direccion: ally.direccion || "",
    telefono: ally.telefono || "",
    email: ally.correo || "",
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;
    const type = searchParams.get("type") || undefined;

    // Llamar al backend
    let data: unknown;
    try {
      data = await apiClient.get<unknown>(endpoints.allies.list());
    } catch (error) {
      // Fallback a datos mock cuando el backend no responde
      console.warn(
        "[API Allies] Backend endpoint unavailable. Using mock data.",
        error
      );

      let filteredData = [...mockNegociantes];

      if (search) {
        const lowerSearch = search.toLowerCase();
        filteredData = filteredData.filter(
          (ally) =>
            ally.nombre.toLowerCase().includes(lowerSearch) ||
            ally.cedulaRif.toLowerCase().includes(lowerSearch) ||
            ally.direccion.toLowerCase().includes(lowerSearch)
        );
      }

      if (type && type !== "Todos") {
        filteredData = filteredData.filter((ally) => ally.tipo === type);
      }

      const total = filteredData.length;
      const startIndex = (page - 1) * limit;
      const paginatedData = filteredData.slice(startIndex, startIndex + limit);

      return NextResponse.json({
        data: paginatedData,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    }

    // Parsear la respuesta del backend
    let allies: ApiAlly[] = [];
    if (Array.isArray(data)) {
      allies = data;
    } else if (typeof data === "object" && data !== null) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.allies)) allies = obj.allies as ApiAlly[];
      else if (Array.isArray(obj.data)) allies = obj.data as ApiAlly[];
    }

    // Transformar al formato del frontend
    let transformedAllies = allies.map(transformApiToAlly);

    // Aplicar filtros
    if (search) {
      const lowerSearch = search.toLowerCase();
      transformedAllies = transformedAllies.filter(
        (ally) =>
          ally.nombre.toLowerCase().includes(lowerSearch) ||
          ally.cedulaRif.toLowerCase().includes(lowerSearch) ||
          ally.direccion.toLowerCase().includes(lowerSearch)
      );
    }

    if (type && type !== "Todos") {
      transformedAllies = transformedAllies.filter(
        (ally) => ally.tipo === type
      );
    }

    // Aplicar paginación
    const total = transformedAllies.length;
    const startIndex = (page - 1) * limit;
    const paginatedAllies = transformedAllies.slice(
      startIndex,
      startIndex + limit
    );

    return NextResponse.json({
      data: paginatedAllies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[API Allies GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener los aliados" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Transformar al formato del backend
    const backendBody = {
      cedula_rif: body.cedulaRif,
      nombre: body.nombre,
      direccion: body.direccion,
      telefono: body.telefono,
      correo: body.email,
    };

    const data = await apiClient.post<ApiAlly>(
      endpoints.allies.create(),
      backendBody
    );
    return NextResponse.json(transformApiToAlly(data), { status: 201 });
  } catch (error) {
    console.error("[API Allies POST] Error:", error);
    return NextResponse.json(
      { error: "Error al crear el aliado" },
      { status: 500 }
    );
  }
}
