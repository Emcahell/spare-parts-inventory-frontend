"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import {
  getAllies,
  getAllyById,
  createAlly,
  updateAlly,
  deleteAlly,
} from "../api";
import { TAlly, AlliesQueryParams } from "../types";

// ============================================================================
// Hooks de consulta (lectura)
// ============================================================================

/**
 * Hook para obtener aliados con paginación y filtros
 */
export function useAllies(params: AlliesQueryParams = {}) {
  const { page, limit, search, type } = params;

  return useQuery({
    queryKey: [...QUERY_KEYS.allies, { page, limit, search, type }],
    queryFn: () => getAllies({ page, limit, search, type }),
    staleTime: QUERY_CONFIG.staleTime.short,
  });
}

/**
 * Hook para obtener un aliado por ID
 */
export function useAlly(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.ally(id ? parseInt(id) : 0),
    queryFn: () => getAllyById(id!),
    enabled: !!id,
    staleTime: QUERY_CONFIG.staleTime.default,
  });
}

// ============================================================================
// Hooks de mutación (escritura)
// ============================================================================

/**
 * Hook para crear un aliado
 */
export function useCreateAlly() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ally: Partial<TAlly>) => createAlly(ally),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allies });
    },
  });
}

/**
 * Hook para actualizar un aliado
 */
export function useUpdateAlly() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TAlly> }) =>
      updateAlly(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ally(parseInt(variables.id)),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allies });
    },
  });
}

/**
 * Hook para eliminar un aliado
 */
export function useDeleteAlly() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAlly(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allies });
    },
  });
}
