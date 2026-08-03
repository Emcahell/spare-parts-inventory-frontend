"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  Upload,
  Download,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Calendar,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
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
import { TSales, TSalesPlatform, TSalesStatus } from "../types";
import { useSales, useDeleteSale } from "../hooks";
import { useConfirmationModal } from "@/hooks/use-confirmation-modal";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";

const SALES_PER_PAGE = 10;

const StatusBadge = ({ status }: { status: TSalesStatus }) => {
  const baseClasses =
    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";

  const statusColors: Record<TSalesStatus, string> = {
    Completado: "bg-green-100 text-green-800",
    Enviado: "bg-blue-100 text-blue-800",
    Pendiente: "bg-yellow-100 text-yellow-800",
    Cancelado: "bg-red-100 text-red-800",
  };

  return (
    <span className={`${baseClasses} ${statusColors[status]}`}>{status}</span>
  );
};

// Skeleton para la tabla mientras carga
function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i} className="border-border-custom">
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-6 w-24 rounded-full" />
          </TableCell>
          <TableCell>
            <div className="flex justify-end space-x-1">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export function SalesTable() {
  const router = useRouter();

  // Estados de filtros y paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [activePlatform, setActivePlatform] = useState<
    TSalesPlatform | "Todos"
  >("Todos");
  const [activeStatusFilter, setActiveStatusFilter] = useState<
    TSalesStatus | "Todos"
  >("Todos");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Hook de React Query para obtener ventas
  const {
    data: salesResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useSales({
    page: currentPage,
    limit: SALES_PER_PAGE,
    search: searchTerm || undefined,
    status: activeStatusFilter !== "Todos" ? activeStatusFilter : undefined,
    platform: activePlatform !== "Todos" ? activePlatform : undefined,
  });

  // Hook para eliminar ventas
  const deleteSaleMutation = useDeleteSale();

  const { modalState, openConfirmation, closeConfirmation, handleConfirm } =
    useConfirmationModal<TSales>();

  // Extraer datos de la respuesta
  const sales = salesResponse?.data ?? [];
  const pagination = salesResponse?.pagination ?? {
    page: 1,
    limit: SALES_PER_PAGE,
    total: 0,
    totalPages: 1,
  };

  const handleView = (saleId: string) => {
    router.push(`/sales/view-sales/${saleId}`);
  };

  const handleEdit = (saleId: string) => {
    router.push(`/sales/edit-sales/${saleId}`);
  };

  const handleDeleteClick = (sale: TSales) => {
    openConfirmation(sale);
  };

  const performDeletion = async (saleId: string) => {
    try {
      await deleteSaleMutation.mutateAsync(saleId);
    } catch (error) {
      console.error("Error al eliminar venta:", error);
    }
  };

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= pagination.totalPages) {
      setCurrentPage(page);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset a primera página al buscar
  };

  const allPlatforms: (TSalesPlatform | "Todos")[] = [
    "Todos",
    "Local",
    "Cashea",
    "Marketplace",
    "MercadoLibre",
  ];
  const allStatuses: (TSalesStatus | "Todos")[] = [
    "Todos",
    "Completado",
    "Pendiente",
    "Enviado",
    "Cancelado",
  ];

  // Estado de error
  if (isError) {
    return (
      <div className="bg-fondo">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold text-titulos mb-2">
            Error al cargar ventas
          </h3>
          <p className="text-subtitulos mb-4">
            {error instanceof Error ? error.message : "Error desconocido"}
          </p>
          <Button onClick={() => refetch()} className="bg-primary-blue">
            <RefreshCw className="w-4 h-4 mr-2" />
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-fondo">
      <div className="flex flex-col mb-6 space-y-4">
        <div className="flex justify-between space-x-2 mb-6">
          <h1 className="text-2xl font-bold text-titulos">
            Transacciones de Ventas
          </h1>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="border-border-custom text-subtitulos hover:bg-fondo relative cursor-pointer"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtrar
              {isFilterOpen && (
                <div className="absolute right-0 top-10 mt-1 w-40 rounded-md shadow-lg bg-fondo-cards ring-1 ring-border-custom ring-opacity-5 z-20">
                  <div className="p-4">
                    {allStatuses.map((status) => (
                      <div
                        key={status}
                        className={`block px-4 py-2 text-sm rounded-md my-1 cursor-pointer ${
                          activeStatusFilter === status
                            ? "bg-primary-blue/20 text-primary-blue"
                            : "text-subtitulos hover:bg-fondo"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStatusFilter(status);
                          setIsFilterOpen(false);
                          setCurrentPage(1);
                        }}
                      >
                        {status}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Button>

            <Button
              variant="outline"
              className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button
              variant="outline"
              className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer"
            >
              <Upload className="w-4 h-4 mr-2" />
              Importar
            </Button>

            <Button
              onClick={() => router.push("/sales/add-new")}
              className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Añadir Venta
            </Button>
          </div>
        </div>

        <div className="flex w-full md:w-auto space-x-6">
          <div className="relative grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-subtitulos" />
            <Input
              type="text"
              placeholder="Buscar por ID de transacción o nombre del cliente..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 w-full bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue py-6"
            />
          </div>

          <Button
            variant="outline"
            className="border-border-custom text-subtitulos hover:bg-fondo py-6 cursor-pointer"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Seleccionar Rango de Fecha
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 pb-2">
        {allPlatforms.map((platform) => (
          <Button
            key={platform}
            variant={activePlatform === platform ? "default" : "ghost"}
            onClick={() => {
              setActivePlatform(platform);
              setCurrentPage(1);
            }}
            className={`
              ${
                activePlatform === platform
                  ? "bg-primary-blue text-white hover:bg-primary-blue/90"
                  : "text-subtitulos hover:bg-fondo border border-border-custom cursor-pointer"
              }
              transition-colors duration-150
            `}
          >
            {platform === "Todos" ? "Todas las Plataformas" : platform}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto bg-fondo-cards rounded-lg shadow-md border border-border-custom">
        <Table>
          <TableHeader className="bg-fondo/50">
            <TableRow className="border-b-border-custom hover:bg-fondo-cards/80">
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                ID TRANSACCIÓN
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                FECHA
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                CLIENTE
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                PLATAFORMA
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                MONTO TOTAL
              </TableHead>
              <TableHead className="pl-4 text-subtitulos text-[1rem]">
                ESTADO
              </TableHead>
              <TableHead className="pl-8 text-subtitulos text-[1rem]">
                ACCIONES
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton />
            ) : sales.length > 0 ? (
              sales.map((sale) => (
                <TableRow
                  key={sale.id}
                  className="border-border-custom hover:bg-fondo"
                >
                  <TableCell className="font-medium text-titulos">
                    {sale.transactionId}
                  </TableCell>
                  <TableCell className="text-subtitulos">{sale.date}</TableCell>
                  <TableCell className="font-medium text-titulos">
                    {sale.customerName}
                  </TableCell>
                  <TableCell className="text-subtitulos">
                    {sale.platform}
                  </TableCell>
                  <TableCell className="font-semibold text-green-600">
                    ${sale.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={sale.status} />
                  </TableCell>
                  <TableCell className="text-right flex justify-end space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleView(sale.id)}
                      className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                      title="Ver Venta"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(sale.id)}
                      className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                      title="Editar Venta"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClick(sale)}
                      disabled={deleteSaleMutation.isPending}
                      className="text-red-500 hover:text-red-500 hover:bg-red-100 cursor-pointer"
                      title="Eliminar Venta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-subtitulos"
                >
                  No se encontraron ventas que coincidan con los filtros.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-subtitulos flex items-center gap-2">
          {isFetching && !isLoading && (
            <RefreshCw className="w-4 h-4 animate-spin text-primary-blue" />
          )}
          Mostrando{" "}
          <b>{Math.min((currentPage - 1) * SALES_PER_PAGE + 1, pagination.total)}</b>{" "}
          a <b>{Math.min(currentPage * SALES_PER_PAGE, pagination.total)}</b> de{" "}
          <b>{pagination.total}</b> resultados.
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium text-titulos">
            Página <b>{currentPage}</b> de <b>{pagination.totalPages || 1}</b>
          </span>
          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === pagination.totalPages || pagination.totalPages === 0}
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={modalState.isOpen}
        onClose={closeConfirmation}
        title="Confirmar Eliminación de Venta"
        description={`¿Estás seguro de que deseas eliminar la transacción ${modalState.product?.transactionId}? Esta acción es irreversible.`}
        onConfirm={() => handleConfirm(performDeletion)}
        confirmText="Eliminar Venta"
        cancelText="Cancelar"
      />
    </div>
  );
}
