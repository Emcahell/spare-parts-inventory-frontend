import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints } from "@/lib/api";
import { ApiError } from "@/lib/api/errors";
import { salesData } from "@/types";

// Tipo para la respuesta del backend
type ApiSale = {
  id: string;
  transaction_id?: string;
  transactionId?: string;
  date?: string;
  fecha?: string;
  customer_name?: string;
  customerName?: string;
  cliente?: string;
  platform?: string;
  plataforma?: string;
  total_amount?: number;
  totalAmount?: number;
  monto_total?: number;
  status?: string;
  estado?: string;
};

// Transformar respuesta del backend al formato del frontend
function transformApiToSale(sale: ApiSale): {
  id: string;
  transactionId: string;
  date: string;
  customerName: string;
  platform: string;
  totalAmount: number;
  status: string;
} {
  return {
    id: sale.id || "",
    transactionId:
      sale.transactionId || sale.transaction_id || `#SAL-${sale.id}`,
    date: sale.date || sale.fecha || new Date().toISOString().split("T")[0],
    customerName:
      sale.customerName || sale.customer_name || sale.cliente || "Sin cliente",
    platform: sale.platform || sale.plataforma || "Local",
    totalAmount:
      sale.totalAmount || sale.total_amount || sale.monto_total || 0,
    status: sale.status || sale.estado || "Pendiente",
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const platform = searchParams.get("platform") || undefined;

    // Intentar llamar al backend
    let data: unknown;
    try {
      data = await apiClient.get<unknown>(endpoints.sales.list());
    } catch (error) {
      // Fallback a datos mock cuando el backend no responde
      if (error instanceof ApiError && error.isNotFound()) {
        console.warn("[API Sales] Backend sales endpoint 404. Using mock sales data.");
      } else {
        console.warn("[API Sales] Backend endpoint unavailable. Using mock sales data.");
      }
      const total = salesData.length;
      const startIndex = (page - 1) * limit;
      const paginatedSales = salesData.slice(startIndex, startIndex + limit);
      return NextResponse.json({
        data: paginatedSales,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    }

    // Parsear la respuesta
    let sales: ApiSale[] = [];
    if (Array.isArray(data)) {
      sales = data;
    } else if (typeof data === "object" && data !== null) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.sales)) sales = obj.sales as ApiSale[];
      else if (Array.isArray(obj.data)) sales = obj.data as ApiSale[];
    }

    // Transformar al formato del frontend
    let transformedSales = sales.map(transformApiToSale);

    // Aplicar filtros
    if (search) {
      const lowerSearch = search.toLowerCase();
      transformedSales = transformedSales.filter(
        (sale) =>
          sale.transactionId.toLowerCase().includes(lowerSearch) ||
          sale.customerName.toLowerCase().includes(lowerSearch)
      );
    }

    if (status && status !== "Todos") {
      transformedSales = transformedSales.filter(
        (sale) => sale.status === status
      );
    }

    if (platform && platform !== "Todos") {
      transformedSales = transformedSales.filter(
        (sale) => sale.platform === platform
      );
    }

    // Ordenar por fecha descendente
    transformedSales.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Aplicar paginación
    const total = transformedSales.length;
    const startIndex = (page - 1) * limit;
    const paginatedSales = transformedSales.slice(
      startIndex,
      startIndex + limit
    );

    return NextResponse.json({
      data: paginatedSales,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[API Sales GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener las ventas" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await apiClient.post<ApiSale>(endpoints.sales.create(), body);
    return NextResponse.json(transformApiToSale(data), { status: 201 });
  } catch (error) {
    console.error("[API Sales POST] Error:", error);
    return NextResponse.json(
      { error: "Error al crear la venta" },
      { status: 500 }
    );
  }
}
