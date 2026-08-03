/**
 * API de Marcas - Funciones centralizadas
 */

import { fetcher } from "@/lib/api/fetcher";
import { TBrand } from "../types";

const BASE = "/api/brands";

/**
 * Obtiene todas las marcas
 */
export async function getBrands(): Promise<TBrand[]> {
  return fetcher(BASE);
}

/**
 * Crea una nueva marca
 */
export async function createBrand(name: string): Promise<TBrand> {
  return fetcher(BASE, { method: "POST", body: { name } });
}

/**
 * Actualiza una marca
 */
export async function updateBrand(
  id: string,
  name: string
): Promise<TBrand> {
  return fetcher(`${BASE}/${id}`, { method: "PUT", body: { name } });
}

/**
 * Elimina una marca
 */
export async function deleteBrand(id: string): Promise<void> {
  return fetcher(`${BASE}/${id}`, { method: "DELETE" });
}
