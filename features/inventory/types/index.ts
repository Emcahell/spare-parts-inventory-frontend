export type TCategory = {
  id: string;
  name: string;
};

export const categories: TCategory[] = [
  { id: "1", name: "Repuestos de Motor" },
  { id: "2", name: "Componentes Eléctricos" },
  { id: "3", name: "Lubricantes y Fluidos" },
  { id: "4", name: "Carrocería" },
  { id: "5", name: "Suspensión y Dirección" },
  { id: "6", name: "Frenos y Transmisión" },
  { id: "7", name: "Iluminación y Electrónica" },
  { id: "8", name: "Inyección y Sistemas de Encendido" },
  { id: "9", name: "Sistemas de Alimentación" },
  { id: "10", name: "Sistemas de Refrigeración" },
  { id: "11", name: "Sistemas de Escape" },
  { id: "12", name: "Sistemas de Dirección y Suspensión" },
  { id: "13", name: "Sistemas de Frenos y Transmisión" },
  { id: "14", name: "Sistemas de Iluminación y Electrónica" },
  { id: "15", name: "Sistemas de Inyección y Sistemas de Encendido" },
  { id: "16", name: "Sistemas de Alimentación" },
  { id: "17", name: "Sistemas de Refrigeración" },
  { id: "18", name: "Sistemas de Escape" },
  { id: "19", name: "Sistemas de Dirección y Suspensión" },
  { id: "20", name: "Sistemas de Frenos y Transmisión" },
  { id: "21", name: "Sistemas de Iluminación y Electrónica" },
  { id: "22", name: "Sistemas de Inyección y Sistemas de Encendido" },
  { id: "23", name: "Sistemas de Alimentación" },
  { id: "24", name: "Sistemas de Refrigeración" },
  { id: "25", name: "Sistemas de Escape" },
  { id: "26", name: "Sistemas de Dirección y Suspensión" },
  { id: "27", name: "Autos Periquitos" },
];

export type TBrand = {
  id: string;
  name: string;
};

export type TSupplier = {
  id: string;
  name: string;
};

export type TProduct = {
  id: string;
  n: number;
  marca: string;
  codigo: string; // SKU
  nombre: string;
  stock: number;
  cashPrice: number;
  transferPrice: number;
  category: TCategory;
  brand: TBrand;
  supplier: TSupplier;
  description: string;
  imageUrl: string;
  stockStatus: "In Stock" | "Low Stock" | "Out of Stock";
};

// Tipos para paginación server-side
export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ProductsQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  stockStatus?: TProduct["stockStatus"];
};

// Datos estáticos (temporales hasta que vengan del backend)
export const categoriesData: TCategory[] = [
  { id: "1", name: "Repuestos de Motor" },
  { id: "2", name: "Componentes Eléctricos" },
  { id: "3", name: "Lubricantes y Fluidos" },
  { id: "4", name: "Carrocería" },
];

export const brandsData: TBrand[] = [
  { id: "A", name: "Motron" },
  { id: "B", name: "Tron" },
  { id: "C", name: "More" },
  { id: "D", name: "AutoMax" },
];

export const suppliersData: TSupplier[] = [
  { id: "D1", name: "Danilo" },
  { id: "S2", name: "Suministros Globales S.A." },
  { id: "I3", name: "Importadora Rápida C.A." },
];
