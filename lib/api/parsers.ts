/**
 * Utilidades de parsing para respuestas de la API
 */

export type SimpleEntity = {
  id: string;
  name: string;
};

/**
 * Parsea un item simple (brand, category, supplier) desde la API
 */
export function parseSimpleItem(item: unknown): SimpleEntity {
  if (typeof item === "object" && item !== null) {
    const obj = item as Record<string, unknown>;
    return {
      id: String(obj.id || obj.ID || ""),
      name: String(obj.name || obj.nombre || item),
    };
  }
  return { id: String(item), name: String(item) };
}

/**
 * Parsea una lista de items simples desde la API
 * Busca en las propiedades comunes: data, brands, categories, suppliers
 */
export function parseSimpleList(data: unknown, key?: string): SimpleEntity[] {
  if (Array.isArray(data)) return data.map(parseSimpleItem);

  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    // Buscar por key específica o propiedades comunes
    const possibleKeys = key
      ? [key, "data"]
      : ["brands", "categories", "suppliers", "data"];

    for (const k of possibleKeys) {
      if (Array.isArray(obj[k]))
        return (obj[k] as unknown[]).map(parseSimpleItem);
    }
  }
  return [];
}

/** Extrae array de productos de la respuesta */
export function parseProductList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.products)) return obj.products as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
  }
  return [];
}

/** Verifica si la respuesta tiene paginación */
export function hasPagination<T>(
  data: unknown
): data is {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
} {
  return (
    typeof data === "object" &&
    data !== null &&
    "pagination" in data &&
    "data" in data
  );
}
