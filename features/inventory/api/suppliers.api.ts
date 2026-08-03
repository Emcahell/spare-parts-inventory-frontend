/**
 * API de Proveedores - Funciones centralizadas
 */

import { fetcher } from "@/lib/api/fetcher";
import { TSupplier } from "../types";

const BASE = "/api/suppliers";

/**
 * Obtiene todos los proveedores
 */
export async function getSuppliers(): Promise<TSupplier[]> {
  return fetcher(BASE);
}

/**
 * Crea un nuevo proveedor
 */
export async function createSupplier(name: string): Promise<TSupplier> {
  return fetcher(BASE, { method: "POST", body: { name } });
}
