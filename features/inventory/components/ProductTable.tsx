"use client";

import { useState, useDeferredValue } from "react";
import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Plus,
  Filter,
  Import,
  Download,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useModal } from "@/contexts/ModalContext";
import { useProducts, useDeleteProduct } from "../hooks/useProducts";
import { StockStatus } from "./StockStatus";
import { TProduct } from "../types";

const PRODUCTS_PER_PAGE = 10;

export function ProductTable() {
  const router = useRouter();
  const { openModal } = useModal();

  // Estado de paginación y búsqueda
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // Debounce de búsqueda usando useDeferredValue
  const deferredSearch = useDeferredValue(searchTerm);

  // Query con paginación server-side
  const {
    data: productsResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useProducts({
    page: currentPage,
    limit: PRODUCTS_PER_PAGE,
    search: deferredSearch || undefined,
  });

  // Mutación para eliminar - React Query invalida automáticamente la cache
  const deleteProductMutation = useDeleteProduct();

  // Extraer datos de la respuesta paginada
  const products = productsResponse?.data ?? [];
  const pagination = productsResponse?.pagination ?? {
    page: 1,
    limit: PRODUCTS_PER_PAGE,
    total: 0,
    totalPages: 1,
  };

  const handleDelete = (product: TProduct) => {
    openModal({
      title: "Confirmar Eliminación",
      description: `¿Estás seguro de que deseas eliminar el producto ${product.nombre}? Esta acción no se puede deshacer.`,
      onConfirm: async () => {
        try {
          await deleteProductMutation.mutateAsync(product.id);
        } catch (error) {
          console.error("Error al eliminar producto:", error);
          alert(
            "Error al eliminar el producto. Por favor, intenta nuevamente."
          );
        }
      },
      confirmText: "Eliminar",
      cancelText: "Cancelar",
    });
  };

  // Funciones de navegación
  const goToNextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages));
  const goToPreviousPage = () =>
    setCurrentPage((prev) => Math.max(prev - 1, 1));

  const handleEdit = (productId: string) => {
    router.push(`/inventory/edit-product/${productId}`);
  };

  const handleVer = (productId: string) => {
    router.push(`/inventory/view-product/${productId}`);
  };

  // Reset página cuando cambia la búsqueda
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <div className="rounded-lg bg-fondo">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-titulos">
          Inventario de Productos
        </h1>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            className="border-border-custom text-subtitulos cursor-pointer"
          >
            <Filter className="w-4 h-4 mr-2" /> Filtrar
          </Button>
          <Button
            variant="outline"
            className="border-border-custom text-subtitulos cursor-pointer"
          >
            <Import className="w-4 h-4 mr-2" /> Importar
          </Button>
          <Button
            variant="outline"
            className="border-border-custom text-subtitulos cursor-pointer"
          >
            <Download className="w-4 h-4 mr-2" /> Exportar
          </Button>
          <Button
            className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer"
            onClick={() => router.push("/inventory/add-new-product")}
          >
            <Plus className="w-4 h-4" /> Añadir Nuevo
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
          <Input
            type="text"
            placeholder="Buscar por marca, código o nombre de producto..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 py-6 bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
          />
          {isFetching && !isLoading && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <RefreshCw className="h-4 w-4 text-subtitulos animate-spin" />
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border-custom bg-fondo-cards">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="bg-fondo/50 border-b-border-custom hover:bg-fondo-cards/80">
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                N°
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                MARCA
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                CÓDIGO
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                NOMBRE
              </TableHead>
              <TableHead className="pl-6 text-subtitulos text-[0.8rem]">
                STOCK
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                PRECIO EFECTIVO
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                PRECIO TRANSFERENCIA
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[0.8rem]">
                ACCIONES
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Estado de carga
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow
                  key={`skeleton-${index}`}
                  className="border-b-border-custom"
                >
                  <TableCell className="pl-4">
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                  <TableCell className="pl-4">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="pl-4">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="flex items-center py-2">
                    <Skeleton className="w-10 h-10 rounded-lg mr-3" />
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : isError ? (
              // Estado de error
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <AlertCircle className="w-12 h-12 text-red-500" />
                    <div className="text-center">
                      <p className="text-red-500 font-semibold mb-1">
                        Error al cargar los productos
                      </p>
                      <p className="text-subtitulos text-sm mb-3">
                        {error instanceof Error
                          ? error.message
                          : "Ocurrió un error desconocido"}
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => refetch()}
                        className="cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Reintentar
                      </Button>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : products.length > 0 ? (
              products.map((product) => (
                <TableRow
                  key={product.id}
                  className="border-b-border-custom hover:bg-fondo"
                >
                  <TableCell className="font-medium text-subtitulos text-[0.8rem]">
                    {product.n}
                  </TableCell>
                  <TableCell className="text-subtitulos text-[0.8rem]">
                    {product.marca}
                  </TableCell>
                  <TableCell className="text-subtitulos text-[0.8rem]">
                    {product.codigo}
                  </TableCell>
                  <TableCell className="flex items-center py-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden mr-3 border border-border-custom">
                      <Image
                        src={
                          product.imageUrl ||
                          "https://pub-f1e052656f5a49bab6f52ec9ca28ab4a.r2.dev/0fd8c894-a72d-49d2-9f51-1dd7e902e865.webp"
                        }
                        alt={product.nombre}
                        width={40}
                        height={40}
                        className="object-cover w-full h-full"
                        unoptimized
                      />
                    </div>
                    <span className="font-semibold text-titulos  text-[0.8rem]">
                      {product.nombre}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StockStatus
                      stock={product.stock}
                      status={product.stockStatus}
                    />
                  </TableCell>
                  <TableCell className="text-subtitulos">
                    ${product.cashPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-subtitulos">
                    ${product.transferPrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleVer(product.id)}
                      className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 mr-1 cursor-pointer"
                      title="Ver Producto"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(product.id)}
                      className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 mr-1 cursor-pointer"
                      title="Editar Producto"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product)}
                      className="text-red-500 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Eliminar Producto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-8 text-subtitulos"
                >
                  {searchTerm
                    ? "No se encontraron productos que coincidan con la búsqueda."
                    : "No hay productos disponibles."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      <div className="flex justify-between items-center mt-4">
        <span className="text-sm text-subtitulos">
          Mostrando <b>{products.length}</b> de <b>{pagination.total}</b>{" "}
          productos totales.
        </span>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
            className="border-border-custom text-primary-blue disabled:opacity-50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium text-titulos">
            Página <b>{pagination.page}</b> de <b>{pagination.totalPages}</b>
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={goToNextPage}
            disabled={currentPage === pagination.totalPages}
            className="border-border-custom text-primary-blue disabled:opacity-50 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
