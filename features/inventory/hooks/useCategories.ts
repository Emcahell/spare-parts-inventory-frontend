"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import { getCategories, createCategory } from "../api";

/**
 * Hook para obtener categorías
 */
export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.categories,
    queryFn: getCategories,
    staleTime: QUERY_CONFIG.staleTime.long, // Las categorías cambian poco
  });
}

/**
 * Hook para crear una nueva categoría
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createCategory(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories });
    },
  });
}
