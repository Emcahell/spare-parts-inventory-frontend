"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import {
  getProducts,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../api";
import { TProduct, ProductsQueryParams } from "../types";

// ============================================================================
// Hooks de consulta (lectura)
// ============================================================================

/**
 * Hook para obtener productos con paginación
 */
export function useProducts(params: ProductsQueryParams = {}) {
  const { page, limit, search } = params;

  return useQuery({
    queryKey: [...QUERY_KEYS.products, { page, limit, search }],
    queryFn: () => getProducts({ page, limit, search }),
    staleTime: QUERY_CONFIG.staleTime.short,
  });
}

/**
 * Hook para obtener todos los productos sin paginación
 */
export function useAllProducts() {
  return useQuery({
    queryKey: [...QUERY_KEYS.products, "all"],
    queryFn: getAllProducts,
    staleTime: QUERY_CONFIG.staleTime.default,
  });
}

/**
 * Hook para obtener un producto por ID
 */
export function useProduct(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.product(id || ""),
    queryFn: () => getProductById(id!),
    enabled: !!id,
    staleTime: QUERY_CONFIG.staleTime.default,
  });
}

// ============================================================================
// Hooks de mutación (escritura)
// ============================================================================

/**
 * Hook para crear un producto
 */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (product: Partial<TProduct>) => createProduct(product),
    onSuccess: () => {
      // Invalida todas las queries de productos para refrescar
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}

/**
 * Hook para actualizar un producto
 */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TProduct> }) =>
      updateProduct(id, data),
    onSuccess: (_, variables) => {
      // Invalida la query específica del producto y la lista
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.product(variables.id) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}

/**
 * Hook para eliminar un producto
 */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}
