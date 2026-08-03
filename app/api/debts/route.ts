import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints } from "@/lib/api";
import { ApiError } from "@/lib/api/errors";
import { mockDebts, TDebt, DebtStatus } from "@/types";

// Tipo para la respuesta del backend
type ApiDebt = {
  id: string;
  debtor_name?: string;
  debtorName?: string;
  nombre_deudor?: string;
  amount_owed?: number;
  amountOwed?: number;
  monto_adeudado?: number;
  amount_paid?: number;
  amountPaid?: number;
  monto_pagado?: number;
  type?: "Por Cobrar" | "Por Pagar";
  tipo?: "Por Cobrar" | "Por Pagar";
  due_date?: string;
  dueDate?: string;
  fecha_vencimiento?: string;
  status?: DebtStatus;
  estado?: string;
  notes?: string;
  notas?: string;
  payments?: { amount: number; date: string }[];
  pagos?: { monto: number; fecha: string }[];
};

// Map backend status to frontend status
function mapStatus(status?: string): DebtStatus {
  const statusMap: Record<string, DebtStatus> = {
    paid: "Paid",
    pagado: "Paid",
    Pagado: "Paid",
    "partially paid": "Partially Paid",
    parcial: "Partially Paid",
    Parcial: "Partially Paid",
    outstanding: "Outstanding",
    pendiente: "Outstanding",
    Pendiente: "Outstanding",
    overdue: "Overdue",
    vencido: "Overdue",
    Vencido: "Overdue",
  };
  return statusMap[status || ""] || (status as DebtStatus) || "Outstanding";
}

// Transformar respuesta del backend al formato del frontend
function transformApiToDebt(debt: ApiDebt): TDebt {
  const payments =
    debt.payments ||
    debt.pagos?.map((p) => ({ amount: p.monto, date: p.fecha })) ||
    [];

  return {
    id: debt.id || "",
    debtorName:
      debt.debtorName ||
      debt.debtor_name ||
      debt.nombre_deudor ||
      "Sin nombre",
    amountOwed:
      debt.amountOwed || debt.amount_owed || debt.monto_adeudado || 0,
    amountPaid:
      debt.amountPaid || debt.amount_paid || debt.monto_pagado || 0,
    type: debt.type || debt.tipo || "Por Cobrar",
    dueDate:
      debt.dueDate ||
      debt.due_date ||
      debt.fecha_vencimiento ||
      new Date().toISOString().split("T")[0],
    status: mapStatus(debt.status || debt.estado),
    notes: debt.notes || debt.notas || "",
    payments,
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;
    const type = searchParams.get("type") || undefined;
    const status = searchParams.get("status") || undefined;

    // Intentar llamar al backend
    let data: unknown;
    try {
      data = await apiClient.get<unknown>(endpoints.debts.list());
    } catch (error) {
      // Fallback a datos mock cuando el backend no responde
      if (error instanceof ApiError && error.isNotFound()) {
        console.warn(
          "[API Debts] Backend debts endpoint 404. Using mock debts data."
        );
      } else {
        console.warn(
          "[API Debts] Backend endpoint unavailable. Using mock debts data."
        );
      }

      // Aplicar filtros a datos mock
      let filteredDebts = [...mockDebts];

      if (search) {
        const lowerSearch = search.toLowerCase();
        filteredDebts = filteredDebts.filter((debt) =>
          debt.debtorName.toLowerCase().includes(lowerSearch)
        );
      }

      if (type && type !== "Todos") {
        filteredDebts = filteredDebts.filter((debt) => debt.type === type);
      }

      if (status && status !== "Todos") {
        filteredDebts = filteredDebts.filter((debt) => debt.status === status);
      }

      const total = filteredDebts.length;
      const startIndex = (page - 1) * limit;
      const paginatedDebts = filteredDebts.slice(startIndex, startIndex + limit);

      return NextResponse.json({
        data: paginatedDebts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    }

    // Parsear la respuesta del backend
    let debts: ApiDebt[] = [];
    if (Array.isArray(data)) {
      debts = data;
    } else if (typeof data === "object" && data !== null) {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.debts)) debts = obj.debts as ApiDebt[];
      else if (Array.isArray(obj.data)) debts = obj.data as ApiDebt[];
    }

    // Transformar al formato del frontend
    let transformedDebts = debts.map(transformApiToDebt);

    // Aplicar filtros
    if (search) {
      const lowerSearch = search.toLowerCase();
      transformedDebts = transformedDebts.filter((debt) =>
        debt.debtorName.toLowerCase().includes(lowerSearch)
      );
    }

    if (type && type !== "Todos") {
      transformedDebts = transformedDebts.filter((debt) => debt.type === type);
    }

    if (status && status !== "Todos") {
      transformedDebts = transformedDebts.filter(
        (debt) => debt.status === status
      );
    }

    // Ordenar por fecha de vencimiento
    transformedDebts.sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );

    // Aplicar paginación
    const total = transformedDebts.length;
    const startIndex = (page - 1) * limit;
    const paginatedDebts = transformedDebts.slice(
      startIndex,
      startIndex + limit
    );

    return NextResponse.json({
      data: paginatedDebts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[API Debts GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener las deudas" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await apiClient.post<ApiDebt>(endpoints.debts.create(), body);
    return NextResponse.json(transformApiToDebt(data), { status: 201 });
  } catch (error) {
    console.error("[API Debts POST] Error:", error);
    return NextResponse.json(
      { error: "Error al crear la deuda" },
      { status: 500 }
    );
  }
}
