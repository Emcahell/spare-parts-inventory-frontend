"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import {
  getDebts,
  getDebtById,
  createDebt,
  updateDebt,
  deleteDebt,
  markDebtAsPaid,
} from "../api";
import { TDebt, DebtsQueryParams } from "../types";

// ============================================================================
// Hooks de consulta (lectura)
// ============================================================================

/**
 * Hook para obtener deudas con paginación y filtros
 */
export function useDebts(params: DebtsQueryParams = {}) {
  const { page, limit, search, type, status } = params;

  return useQuery({
    queryKey: [...QUERY_KEYS.debts, { page, limit, search, type, status }],
    queryFn: () => getDebts({ page, limit, search, type, status }),
    staleTime: QUERY_CONFIG.staleTime.short,
  });
}

/**
 * Hook para obtener una deuda por ID
 */
export function useDebt(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.debt(id || ""),
    queryFn: () => getDebtById(id!),
    enabled: !!id,
    staleTime: QUERY_CONFIG.staleTime.default,
  });
}

// ============================================================================
// Hooks de mutación (escritura)
// ============================================================================

/**
 * Hook para crear una deuda
 */
export function useCreateDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (debt: Partial<TDebt>) => createDebt(debt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debts });
    },
  });
}

/**
 * Hook para actualizar una deuda
 */
export function useUpdateDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TDebt> }) =>
      updateDebt(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debt(variables.id) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debts });
    },
  });
}

/**
 * Hook para eliminar una deuda
 */
export function useDeleteDebt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDebt(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debts });
    },
  });
}

/**
 * Hook para marcar una deuda como pagada
 */
export function useMarkDebtAsPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markDebtAsPaid(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debt(id) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.debts });
    },
  });
}
