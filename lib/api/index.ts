/**
 * API Client - Exportaciones principales
 *
 * Este módulo contiene dos clientes:
 *
 * 1. `apiClient` - Para Route Handlers (servidor) → llama al backend externo
 * 2. `fetcher` - Para componentes cliente → llama a los Route Handlers
 *
 * @example
 * ```ts
 * // En Route Handler (servidor)
 * import { apiClient, endpoints } from "@/lib/api";
 * const products = await apiClient.get(endpoints.products.list({ page: 1 }));
 *
 * // En componente cliente (con React Query)
 * import { fetcher } from "@/lib/api";
 * const data = await fetcher<Product[]>("/api/products");
 * ```
 */

// Cliente para Route Handlers → Backend externo
export * from "./client";
export * from "./config";
export * from "./endpoints";
export * from "./errors";
export * from "./parsers";

// Cliente para componentes cliente → Route Handlers
export * from "./fetcher";
