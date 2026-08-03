"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  Plus,
  DollarSign,
  Pencil,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Filter,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebts, useMarkDebtAsPaid } from "@/features/debts/hooks/useDebts";
import { DebtStatus, DebtType } from "@/features/debts/types";

const STATUS_COLORS: Record<DebtStatus, string> = {
  Paid: "bg-green-100 text-green-500",
  "Partially Paid": "bg-blue-100 text-blue-500",
  Outstanding: "bg-yellow-100 text-yellow-700",
  Overdue: "bg-red-100 text-red-500",
};

const STATUS_LABELS: Record<DebtStatus, string> = {
  Paid: "Pagado",
  "Partially Paid": "Parcialmente Pagado",
  Outstanding: "Pendiente",
  Overdue: "Vencido",
};

const DEBT_TYPES = ["Todos", "Deudas por Cobrar", "Deudas por Pagar"] as const;
const STATUS_FILTERS: ("Todos" | DebtStatus)[] = [
  "Todos",
  "Paid",
  "Partially Paid",
  "Outstanding",
  "Overdue",
];

export default function DebtsPage() {
  const router = useRouter();
  const [selectedType, setSelectedType] =
    useState<(typeof DEBT_TYPES)[number]>("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Todos" | DebtStatus>(
    "Todos"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Convertir tipo de filtro a formato de API
  const typeFilter: DebtType | undefined =
    selectedType === "Deudas por Cobrar"
      ? "Por Cobrar"
      : selectedType === "Deudas por Pagar"
      ? "Por Pagar"
      : undefined;

  // Obtener deudas con React Query
  const { data: debtsResponse, isLoading, isError } = useDebts({
    page: currentPage,
    limit: itemsPerPage,
    search: searchTerm || undefined,
    type: typeFilter,
    status: statusFilter !== "Todos" ? statusFilter : undefined,
  });

  // Mutación para marcar como pagada
  const markAsPaidMutation = useMarkDebtAsPaid();

  // Procesar datos con filtro de fecha adicional (lado cliente)
  const filteredDebts = useMemo(() => {
    let debts = (debtsResponse?.data || []).map((debt) => ({
      ...debt,
      amountRemaining: debt.amountOwed - debt.amountPaid,
    }));

    // Filtro por fecha (lado cliente porque es más específico)
    if (dateFilter) {
      debts = debts.filter((d) => d.dueDate === dateFilter);
    }

    return debts;
  }, [debtsResponse?.data, dateFilter]);

  // Paginación (usando datos del servidor)
  const totalPages = debtsResponse?.pagination?.totalPages || 1;
  const totalItems = debtsResponse?.pagination?.total || 0;

  const handleMarkAsPaid = (id: string, name: string) => {
    console.log(`Marcando deuda ${id} de ${name} como PAGADA.`);
    markAsPaidMutation.mutate(id);
  };

  const handleEditDebt = (id: string) => {
    router.push(`/debts/edit-debts/${id}`);
  };

  const handleAddPayment = () => {
    router.push("/debts/add-debts");
  };

  const handleGoToPaymentsSection = (id: string) => {
    router.push(`/debts/edit-debts/${id}#abonos`);
  };

  // Resetear página al cambiar filtros
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (type: (typeof DEBT_TYPES)[number]) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  const handleStatusChange = (status: "Todos" | DebtStatus) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleDateChange = (value: string) => {
    setDateFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-titulos">Deudas</h1>
          <div className="flex space-x-2 items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="border-border-custom text-subtitulos cursor-pointer h-9 px-3 flex items-center"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filtrar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {STATUS_FILTERS.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`cursor-pointer text-sm ${
                      statusFilter === status
                        ? "bg-blue-100 text-primary-blue font-semibold"
                        : "text-subtitulos"
                    }`}
                  >
                    {status === "Todos" ? "Todos" : STATUS_LABELS[status]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
              onClick={handleAddPayment}
            >
              <Plus className="h-5 w-5" />
              Añadir Deuda
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
            <Input
              placeholder="Buscar por nombre del deudor..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 py-6 bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
            />
          </div>
          <div className="relative w-full md:w-56">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full pl-10 h-12 text-base bg-fondo-cards cursor-pointer"
            />
          </div>
        </div>

        <div className="flex space-x-2 mb-8 overflow-x-auto pb-2">
          {DEBT_TYPES.map((type) => (
            <Button
              key={type}
              variant={selectedType === type ? "default" : "outline"}
              className={`min-w-[120px] ${
                selectedType === type
                  ? "bg-primary-blue hover:bg-primary-blue"
                  : "text-subtitulos hover:bg-fondo cursor-pointer"
              }`}
              onClick={() => handleTypeChange(type)}
            >
              {type}
            </Button>
          ))}
        </div>

        {/* Tabla de Deudas */}
        <Card className="overflow-x-auto bg-fondo-cards rounded-lg shadow-md border border-border-custom py-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-fondo hover:bg-fondo">
                  <TableHead className="text-subtitulos">DEUDOR</TableHead>
                  <TableHead className="text-subtitulos">
                    MONTO ADEUDADO
                  </TableHead>
                  <TableHead className="text-subtitulos">
                    MONTO RESTANTE
                  </TableHead>
                  <TableHead className="text-subtitulos">TIPO</TableHead>
                  <TableHead className="text-subtitulos">
                    FECHA DE VENCIMIENTO
                  </TableHead>
                  <TableHead className="text-subtitulos">ESTADO</TableHead>
                  <TableHead className="text-center w-[150px] text-subtitulos">
                    ACCIONES
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-subtitulos"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando deudas...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-red-500"
                    >
                      Error al cargar las deudas. Por favor, intenta de nuevo.
                    </TableCell>
                  </TableRow>
                ) : filteredDebts.length > 0 ? (
                  filteredDebts.map((debt) => (
                    <TableRow key={debt.id} className="hover:bg-fondo">
                      <TableCell className="font-semibold text-subtitulos">
                        {debt.debtorName}
                      </TableCell>
                      <TableCell className="font-medium text-titulos">
                        ${debt.amountOwed.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-bold text-titulos">
                        ${debt.amountRemaining.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            debt.type === "Por Cobrar"
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-pink-100 text-pink-700"
                          }`}
                        >
                          {debt.type}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-subtitulos">
                        {debt.dueDate}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_COLORS[debt.status]
                          }`}
                        >
                          {STATUS_LABELS[debt.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-center space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleGoToPaymentsSection(debt.id)}
                          className="text-primary-blue hover:text-primary-blue cursor-pointer hover:bg-primary-blue/10"
                          title="Registrar Abono"
                        >
                          <DollarSign className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditDebt(debt.id)}
                          className="text-primary-blue hover:text-primary-blue cursor-pointer hover:bg-primary-blue/10"
                          title="Editar Deuda"
                        >
                          <Pencil className="h-5 w-5" />
                        </Button>
                        {debt.amountRemaining > 0 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleMarkAsPaid(debt.id, debt.debtorName)
                            }
                            className="text-green-500 hover:text-green-500 cursor-pointer hover:bg-primary-blue/10"
                            title="Marcar como Pagada"
                            disabled={
                              debt.status === "Paid" ||
                              markAsPaidMutation.isPending
                            }
                          >
                            {markAsPaidMutation.isPending ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                              <CheckCircle className="h-5 w-5" />
                            )}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-subtitulos"
                    >
                      No se encontraron deudas que coincidan con los filtros.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Paginación */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-subtitulos">
            Mostrando <b>{Math.min(itemsPerPage, filteredDebts.length)}</b> de{" "}
            <b>{totalItems}</b> resultados.
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1 || isLoading}
              className="border-border-custom text-primary-blue disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex space-x-1">
              <span className="text-sm font-medium text-titulos">
                Página <b>{currentPage}</b> de <b>{totalPages}</b>
              </span>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages || totalPages === 0 || isLoading}
              className="border-border-custom text-primary-blue disabled:opacity-50 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
