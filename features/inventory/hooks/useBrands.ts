"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import { getBrands, createBrand } from "../api";

/**
 * Hook para obtener y crear marcas
 *
 * @example
 * ```tsx
 * const { data: brands, isLoading } = useBrands();
 * const { mutateAsync: create, isPending } = useCreateBrand();
 *
 * // Crear nueva marca
 * await create("Nueva Marca");
 * ```
 */
export function useBrands() {
  return useQuery({
    queryKey: QUERY_KEYS.brands,
    queryFn: getBrands,
    staleTime: QUERY_CONFIG.staleTime.long, // Las marcas cambian poco
  });
}

/**
 * Hook para crear una nueva marca
 */
export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createBrand(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.brands });
    },
  });
}
