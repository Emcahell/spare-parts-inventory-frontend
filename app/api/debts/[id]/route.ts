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

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Intentar llamar al backend
    try {
      const data = await apiClient.get<ApiDebt>(endpoints.debts.byId(id));
      return NextResponse.json(transformApiToDebt(data));
    } catch (error) {
      // Fallback a datos mock
      if (error instanceof ApiError && error.isNotFound()) {
        console.warn(
          "[API Debt] Backend debt endpoint 404. Using mock debt data."
        );
      } else {
        console.warn(
          "[API Debt] Backend endpoint unavailable. Using mock debt data."
        );
      }

      const mockDebt = mockDebts.find((d) => d.id === id);
      if (!mockDebt) {
        return NextResponse.json(
          { error: "Deuda no encontrada" },
          { status: 404 }
        );
      }
      return NextResponse.json(mockDebt);
    }
  } catch (error) {
    console.error("[API Debt GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener la deuda" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const data = await apiClient.put<ApiDebt>(endpoints.debts.update(id), body);
    return NextResponse.json(transformApiToDebt(data));
  } catch (error) {
    console.error("[API Debt PUT] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar la deuda" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    await apiClient.delete(endpoints.debts.delete(id));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[API Debt DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar la deuda" },
      { status: 500 }
    );
  }
}
