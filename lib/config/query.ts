/**
 * Configuración centralizada de React Query
 * Todas las configuraciones de cache y staleTime deben definirse aquí
 */

export const QUERY_CONFIG = {
  // Tiempos de stale (cuándo los datos se consideran "viejos")
  staleTime: {
    default: 60 * 1000, // 1 minuto
    short: 30 * 1000, // 30 segundos
    long: 5 * 60 * 1000, // 5 minutos
    realtime: 10 * 1000, // 10 segundos para datos que cambian frecuentemente
  },

  // Tiempos de cache (cuánto tiempo mantener datos en memoria)
  cacheTime: {
    default: 5 * 60 * 1000, // 5 minutos
    long: 30 * 60 * 1000, // 30 minutos
  },

  // Configuración de reintentos
  retry: {
    default: 1,
    important: 3,
  },

  // Intervalos de refetch automático
  refetchInterval: {
    dolarRates: 5 * 60 * 1000, // 5 minutos para tasas de dólar
  },
} as const;

// Query keys centralizadas para evitar typos y facilitar invalidación
export const QUERY_KEYS = {
  // Inventory
  products: ["products"] as const,
  product: (id: string) => ["product", id] as const,
  categories: ["categories"] as const,
  brands: ["brands"] as const,
  suppliers: ["suppliers"] as const,

  // Dolar rates
  dolarRate: (type: "oficial" | "binance") => ["dolarRate", type] as const,

  // Sales
  sales: ["sales"] as const,
  sale: (id: string) => ["sale", id] as const,

  // Debts
  debts: ["debts"] as const,
  debt: (id: string) => ["debt", id] as const,

  // Orders
  orders: ["orders"] as const,
  order: (id: string) => ["order", id] as const,

  // Failures
  failures: ["failures"] as const,
  failure: (id: string) => ["failure", id] as const,

  // Allies (Negociantes)
  allies: ["allies"] as const,
  ally: (id: number) => ["ally", id] as const,
} as const;

// Configuración por defecto para el QueryClient
export const DEFAULT_QUERY_OPTIONS = {
  queries: {
    staleTime: QUERY_CONFIG.staleTime.default,
    gcTime: QUERY_CONFIG.cacheTime.default,
    refetchOnWindowFocus: false,
    retry: QUERY_CONFIG.retry.default,
  },
} as const;
