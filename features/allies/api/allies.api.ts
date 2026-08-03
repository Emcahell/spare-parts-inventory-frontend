/**
 * API de Aliados (Negociantes) - Funciones centralizadas
 *
 * Este archivo contiene todas las funciones para interactuar con la API de aliados.
 */

import { fetcher } from "@/lib/api/fetcher";
import { TAlly, AlliesQueryParams } from "../types";

const BASE = "/api/allies";

export type PaginatedAlliesResponse = {
  data: TAlly[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

/**
 * Obtiene aliados con paginación y filtros
 */
export async function getAllies(
  params: AlliesQueryParams = {}
): Promise<PaginatedAlliesResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.type && params.type !== "Todos") query.set("type", params.type);

  const queryString = query.toString();
  return fetcher(`${BASE}${queryString ? `?${queryString}` : ""}`);
}

/**
 * Obtiene un aliado por ID
 */
export async function getAllyById(id: string): Promise<TAlly> {
  return fetcher(`${BASE}/${id}`);
}

/**
 * Crea un nuevo aliado
 */
export async function createAlly(ally: Partial<TAlly>): Promise<TAlly> {
  return fetcher(BASE, { method: "POST", body: ally });
}

/**
 * Actualiza un aliado existente
 */
export async function updateAlly(
  id: string,
  ally: Partial<TAlly>
): Promise<TAlly> {
  return fetcher(`${BASE}/${id}`, { method: "PUT", body: ally });
}

/**
 * Elimina un aliado
 */
export async function deleteAlly(id: string): Promise<void> {
  return fetcher(`${BASE}/${id}`, { method: "DELETE" });
}
