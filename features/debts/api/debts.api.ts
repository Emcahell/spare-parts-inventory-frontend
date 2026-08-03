/**
 * API de Deudas - Funciones centralizadas
 *
 * Este archivo contiene todas las funciones para interactuar con la API de deudas.
 */

import { fetcher } from "@/lib/api/fetcher";
import { TDebt, DebtsQueryParams } from "../types";

const BASE = "/api/debts";

export type PaginatedDebtsResponse = {
  data: TDebt[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

/**
 * Obtiene deudas con paginación y filtros
 */
export async function getDebts(
  params: DebtsQueryParams = {}
): Promise<PaginatedDebtsResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);

  const queryString = query.toString();
  return fetcher(`${BASE}${queryString ? `?${queryString}` : ""}`);
}

/**
 * Obtiene una deuda por ID
 */
export async function getDebtById(id: string): Promise<TDebt> {
  return fetcher(`${BASE}/${id}`);
}

/**
 * Crea una nueva deuda
 */
export async function createDebt(debt: Partial<TDebt>): Promise<TDebt> {
  return fetcher(BASE, { method: "POST", body: debt });
}

/**
 * Actualiza una deuda existente
 */
export async function updateDebt(
  id: string,
  debt: Partial<TDebt>
): Promise<TDebt> {
  return fetcher(`${BASE}/${id}`, { method: "PUT", body: debt });
}

/**
 * Elimina una deuda
 */
export async function deleteDebt(id: string): Promise<void> {
  return fetcher(`${BASE}/${id}`, { method: "DELETE" });
}

/**
 * Marca una deuda como pagada
 */
export async function markDebtAsPaid(id: string): Promise<TDebt> {
  return fetcher(`${BASE}/${id}`, {
    method: "PUT",
    body: { status: "Paid" },
  });
}
