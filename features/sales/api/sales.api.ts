/**
 * API de Ventas - Funciones centralizadas
 *
 * Este archivo contiene todas las funciones para interactuar con la API de ventas.
 */

import { fetcher } from "@/lib/api/fetcher";
import { TSales, SalesQueryParams } from "../types";

const BASE = "/api/sales";

export type PaginatedSalesResponse = {
  data: TSales[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

/**
 * Obtiene ventas con paginación
 */
export async function getSales(
  params: SalesQueryParams = {}
): Promise<PaginatedSalesResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.platform) query.set("platform", params.platform);

  const queryString = query.toString();
  return fetcher(`${BASE}${queryString ? `?${queryString}` : ""}`);
}

/**
 * Obtiene una venta por ID
 */
export async function getSaleById(id: string): Promise<TSales> {
  return fetcher(`${BASE}/${id}`);
}

/**
 * Crea una nueva venta
 */
export async function createSale(sale: Partial<TSales>): Promise<TSales> {
  return fetcher(BASE, { method: "POST", body: sale });
}

/**
 * Actualiza una venta existente
 */
export async function updateSale(
  id: string,
  sale: Partial<TSales>
): Promise<TSales> {
  return fetcher(`${BASE}/${id}`, { method: "PUT", body: sale });
}

/**
 * Elimina una venta
 */
export async function deleteSale(id: string): Promise<void> {
  return fetcher(`${BASE}/${id}`, { method: "DELETE" });
}
