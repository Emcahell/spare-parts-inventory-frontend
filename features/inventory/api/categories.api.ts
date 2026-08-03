/**
 * API de Categorías - Funciones centralizadas
 */

import { fetcher } from "@/lib/api/fetcher";
import { TCategory } from "../types";

const BASE = "/api/categories";

/**
 * Obtiene todas las categorías
 */
export async function getCategories(): Promise<TCategory[]> {
  return fetcher(BASE);
}

/**
 * Crea una nueva categoría
 */
export async function createCategory(name: string): Promise<TCategory> {
  return fetcher(BASE, { method: "POST", body: { name } });
}
