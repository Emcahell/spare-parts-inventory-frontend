/**
 * API de Productos - Funciones centralizadas
 *
 * Este archivo contiene todas las funciones para interactuar con la API de productos.
 * Se usan tanto en hooks de React Query como en Server Actions.
 */

import { fetcher } from "@/lib/api/fetcher";
import { TProduct, ProductsQueryParams, PaginatedResponse } from "../types";

const BASE = "/api/products";

/**
 * Obtiene productos con paginación
 */
export async function getProducts(
  params: ProductsQueryParams = {}
): Promise<PaginatedResponse<TProduct>> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);

  const queryString = query.toString();
  return fetcher(`${BASE}${queryString ? `?${queryString}` : ""}`);
}

/**
 * Obtiene todos los productos sin paginación
 */
export async function getAllProducts(): Promise<TProduct[]> {
  return fetcher(`${BASE}/all`);
}

/**
 * Obtiene un producto por ID
 */
export async function getProductById(id: string): Promise<TProduct> {
  return fetcher(`${BASE}/${id}`);
}

/**
 * Crea un nuevo producto
 */
export async function createProduct(
  product: Partial<TProduct>
): Promise<TProduct> {
  return fetcher(BASE, { method: "POST", body: product });
}

/**
 * Actualiza un producto existente
 */
export async function updateProduct(
  id: string,
  product: Partial<TProduct>
): Promise<TProduct> {
  return fetcher(`${BASE}/${id}`, { method: "PUT", body: product });
}

/**
 * Elimina un producto
 */
export async function deleteProduct(id: string): Promise<void> {
  return fetcher(`${BASE}/${id}`, { method: "DELETE" });
}
