import { TProduct } from "../types";

const DEFAULT_IMAGE = "https://placehold.co/50x50/10b981/ffffff?text=PR";

// ============================================================================
// Tipos de la API
// ============================================================================

export interface ApiSupplier {
  id: number;
  nombre: string;
  cedula_rif: string;
  direccion: string;
  telefono: string;
  correo: string;
}

export interface ApiBrand {
  id: number;
  nombre: string;
  descripcion: string;
  proveedores_id: number;
  proveedor: ApiSupplier;
}

export interface ApiProduct {
  id: number;
  codigo_producto: string;
  nombre: string;
  categoria: string;
  categoria_id?: number;
  descripcion: string;
  precio_bcv: string;
  precio_usdt: string;
  imagen: string | null;
  stock: number;
  estado: string;
  marca_repuestos_id: number;
  proveedores_id?: number;
  marca_repuesto?: ApiBrand;
}

// ============================================================================
// Transformaciones: API -> TProduct
// ============================================================================

const estadoToStockStatus = (
  estado: string,
  stock: number
): TProduct["stockStatus"] => {
  const estadoLower = estado.toLowerCase();
  if (estadoLower === "sin stock" || stock === 0) return "Out of Stock";
  if (estadoLower === "por agotar" || stock < 10) return "Low Stock";
  return "In Stock";
};

export const transformApiToProduct = (
  api: ApiProduct,
  index: number
): TProduct => {
  return {
    id: String(api.id),
    n: index + 1,
    marca: api.marca_repuesto?.nombre || `Marca ${api.marca_repuestos_id}`,
    codigo: api.codigo_producto,
    nombre: api.nombre.trim(),
    stock: api.stock,
    cashPrice: parseFloat(api.precio_bcv) || 0,
    transferPrice: parseFloat(api.precio_usdt) || 0,
    category: { id: String(api.categoria_id || ""), name: api.categoria || "" },
    brand: {
      id: String(api.marca_repuesto?.id || api.marca_repuestos_id),
      name: api.marca_repuesto?.nombre || `Marca ${api.marca_repuestos_id}`,
    },
    supplier: {
      id: String(api.proveedores_id || api.marca_repuesto?.proveedor?.id || ""),
      name: api.marca_repuesto?.proveedor?.nombre || "",
    },
    description: api.descripcion || "",
    imageUrl: api.imagen || DEFAULT_IMAGE,
    stockStatus: estadoToStockStatus(api.estado, api.stock),
  };
};

// ============================================================================
// Transformaciones: TProduct -> API
// ============================================================================

const stockStatusToEstado = {
  "In Stock": "disponible",
  "Low Stock": "por agotar",
  "Out of Stock": "sin stock",
} as const;

export const transformProductToApi = (
  product: Partial<TProduct>
): Partial<ApiProduct> => {
  const result: Partial<ApiProduct> = {};

  if (product.codigo) result.codigo_producto = product.codigo;
  if (product.nombre) result.nombre = product.nombre;
  if (product.category?.id) {
    result.categoria_id = parseInt(product.category.id) || undefined;
  }
  if (product.category?.name) result.categoria = product.category.name;
  if (product.description) result.descripcion = product.description;
  if (product.cashPrice !== undefined)
    result.precio_bcv = String(product.cashPrice);
  if (product.transferPrice !== undefined)
    result.precio_usdt = String(product.transferPrice);
  // Solo enviar imagen si es una URL válida (no blob URLs del navegador)
  if (product.imageUrl && !product.imageUrl.startsWith("blob:")) {
    result.imagen = product.imageUrl;
  } else {
    result.imagen = null;
  }
  if (product.stock !== undefined) result.stock = product.stock;
  if (product.stockStatus) {
    result.estado = stockStatusToEstado[product.stockStatus];
  }
  if (product.brand?.id) {
    result.marca_repuestos_id = parseInt(product.brand.id) || 1;
  }
  if (product.supplier?.id) {
    result.proveedores_id = parseInt(product.supplier.id) || undefined;
  }

  return result;
};
