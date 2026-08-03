/**
 * Endpoints centralizados de la API
 *
 * Este archivo contiene todos los endpoints del backend.
 * Úsalo para mantener consistencia y evitar typos en las rutas.
 *
 * @example
 * ```ts
 * import { endpoints } from "@/lib/api/endpoints";
 * const data = await apiClient.get(endpoints.products.list());
 * ```
 */
export const endpoints = {
  /**
   * Endpoints de productos
   */
  products: {
    list: (params?: { page?: number; limit?: number; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.page) query.set("page", String(params.page));
      if (params?.limit) query.set("limit", String(params.limit));
      if (params?.search) query.set("search", params.search);
      const queryString = query.toString();
      return `/api/products${queryString ? `?${queryString}` : ""}`;
    },
    byId: (id: string) => `/api/products/${id}`,
    create: () => "/api/products",
    update: (id: string) => `/api/products/${id}`,
    delete: (id: string) => `/api/products/${id}`,
    uploadImage: () => "/api/products/upload-image",
  },
  /**
   * Endpoints de categorías
   */
  categories: {
    list: () => "/api/categories",
    create: () => "/api/categories",
  },
  /**
   * Endpoints de marcas
   */
  brands: {
    list: () => "/api/brands",
    create: () => "/api/brands",
    detail: (id: string) => `/api/brands/${id}`,
    update: (id: string) => `/api/brands/${id}`,
    delete: (id: string) => `/api/brands/${id}`,
  },
  /**
   * Endpoints de proveedores
   */
  suppliers: {
    list: () => "/api/suppliers",
    create: () => "/api/suppliers",
  },
  sales: {
    list: () => "/sales/",
    create: () => "/sales/",
    byId: (id: string) => `/sales/${id}`,
    update: (id: string) => `/sales/${id}`,
    delete: (id: string) => `/sales/${id}`,
  },
  /**
   * Endpoints de deudas
   */
  debts: {
    list: () => "/debts/",
    create: () => "/debts/",
    byId: (id: string) => `/debts/${id}`,
    update: (id: string) => `/debts/${id}`,
    delete: (id: string) => `/debts/${id}`,
  },
  /**
   * Endpoints de aliados/negociantes
   */
  allies: {
    list: () => "/api/Allies/",
    create: () => "/api/Allies/",
    byId: (id: number) => `/api/Allies/${id}`,
    update: (id: number) => `/api/Allies/${id}`,
    delete: (id: number) => `/api/Allies/${id}`,
  },
} as const;
