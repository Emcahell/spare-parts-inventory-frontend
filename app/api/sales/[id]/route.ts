import { NextRequest, NextResponse } from "next/server";
import { apiClient, endpoints } from "@/lib/api";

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

function transformApiToSale(sale: ApiSale) {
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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await apiClient.get<ApiSale>(endpoints.sales.byId(id));
    return NextResponse.json(transformApiToSale(data));
  } catch (error) {
    console.error("[API Sales GET by ID] Error:", error);
    return NextResponse.json(
      { error: "Venta no encontrada" },
      { status: 404 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = await apiClient.put<ApiSale>(endpoints.sales.update(id), body);
    return NextResponse.json(transformApiToSale(data));
  } catch (error) {
    console.error("[API Sales PUT] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar la venta" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await apiClient.delete(endpoints.sales.delete(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API Sales DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar la venta" },
      { status: 500 }
    );
  }
}
