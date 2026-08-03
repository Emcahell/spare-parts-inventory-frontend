"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, QUERY_CONFIG } from "@/lib/config/query";
import { getSuppliers, createSupplier } from "../api";

/**
 * Hook para obtener proveedores
 */
export function useSuppliers() {
  return useQuery({
    queryKey: QUERY_KEYS.suppliers,
    queryFn: getSuppliers,
    staleTime: QUERY_CONFIG.staleTime.long, // Los proveedores cambian poco
  });
}

/**
 * Hook para crear un nuevo proveedor
 */
export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createSupplier(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.suppliers });
    },
  });
}
