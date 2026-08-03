"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import {
  getSales,
  getSaleById,
  createSale,
  updateSale,
  deleteSale,
} from "../api";
import { TSales, SalesQueryParams } from "../types";

// ============================================================================
// Hooks de consulta (lectura)
// ============================================================================

/**
 * Hook para obtener ventas con paginación y filtros
 */
export function useSales(params: SalesQueryParams = {}) {
  const { page, limit, search, status, platform } = params;

  return useQuery({
    queryKey: [...QUERY_KEYS.sales, { page, limit, search, status, platform }],
    queryFn: () => getSales({ page, limit, search, status, platform }),
    staleTime: QUERY_CONFIG.staleTime.short,
  });
}

/**
 * Hook para obtener una venta por ID
 */
export function useSale(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.sale(id || ""),
    queryFn: () => getSaleById(id!),
    enabled: !!id,
    staleTime: QUERY_CONFIG.staleTime.default,
  });
}

// ============================================================================
// Hooks de mutación (escritura)
// ============================================================================

/**
 * Hook para crear una venta
 */
export function useCreateSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sale: Partial<TSales>) => createSale(sale),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sales });
    },
  });
}

/**
 * Hook para actualizar una venta
 */
export function useUpdateSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TSales> }) =>
      updateSale(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sale(variables.id) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sales });
    },
  });
}

/**
 * Hook para eliminar una venta
 */
export function useDeleteSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSale(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sales });
    },
  });
}
