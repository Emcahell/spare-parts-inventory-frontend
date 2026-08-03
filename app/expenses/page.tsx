"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MOCK_GASTOS, Gasto, ExpenseType } from "@/types";

export default function ExpensesPage() {
  const [data, setData] = useState<Gasto[]>(MOCK_GASTOS);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"Todos" | ExpenseType>("Todos");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = item.nombre
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesType =
        filterType === "Todos" ? true : item.tipo === filterType;
      return matchesSearch && matchesType;
    });
  }, [data, search, filterType]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleDelete = (id: string) => {
    if (confirm("¿Está seguro de que desea eliminar este gasto?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getFilterButtonClass = (isActive: boolean) =>
    isActive
      ? "bg-primary-blue text-white hover:text-white hover:bg-prumary-blue shadow-sm"
      : "bg-fondo-cards hover:bg-fondo text-subtitulos hover:text-titulos border border-border-custom cursor-pointer";

  const getBadgeStyle = (tipo: ExpenseType) => {
    if (tipo === "Operativo")
      return "bg-blue-100 text-blue-700 hover:bg-blue-100 border-0";
    if (tipo === "Personal")
      return "bg-green-100 text-green-700 hover:bg-green-100 border-0";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="p-8 bg-fondo min-h-screen space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-titulos">Gastos</h1>
        <Link href="/expenses/add-expense">
          <Button className="bg-primary-blue hover:bg-primary-blue/80 font-medium cursor-pointer">
            <Plus className="mr-2 h-4 w-4" /> Crear Gasto
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
          <Input
            placeholder="Buscar por nombre de gasto..."
            className="pl-10 h-12 bg-fondo-cards shadow-sm rounded-lg text-base border-border-custom focus-visible:ring-primary-blue"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 p-1 bg-fondo rounded-lg">
          <Button
            onClick={() => setFilterType("Todos")}
            className={`flex-1 rounded-md h-9 text-sm font-medium transition-all ${getFilterButtonClass(
              filterType === "Todos",
            )}`}
            variant="ghost"
          >
            Todos
          </Button>
          <Button
            onClick={() => setFilterType("Operativo")}
            className={`flex-1 rounded-md h-9 text-sm font-medium transition-all ${getFilterButtonClass(
              filterType === "Operativo",
            )}`}
            variant="ghost"
          >
            Operativos
          </Button>
          <Button
            onClick={() => setFilterType("Personal")}
            className={`flex-1 rounded-md h-9 text-sm font-medium transition-all ${getFilterButtonClass(
              filterType === "Personal",
            )}`}
            variant="ghost"
          >
            Personales
          </Button>
        </div>
      </div>

      <div className="bg-fondo-cards border rounded-xl shadow-md overflow-hidden mt-4">
        <Table>
          <TableHeader className="bg-fondo">
            <TableRow>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase tracking-wider py-4 pl-6">
                Nombre Gasto
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase tracking-wider py-4">
                Fecha
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase tracking-wider py-4">
                Monto
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase tracking-wider py-4">
                Tipo
              </TableHead>
              <TableHead className="font-semibold text-xs text-subtitulos uppercase tracking-wider py-4 text-right pr-6">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((item) => (
                <TableRow
                  key={item.id}
                  className="hover:bg-fondo border-b border-border-custom last:border-0"
                >
                  <TableCell className="pl-6 py-4 font-medium text-titulos">
                    {item.nombre}
                  </TableCell>
                  <TableCell className="py-4 text-subtitulos text-sm">
                    {format(item.fecha, "dd/MM/yyyy")}
                  </TableCell>
                  <TableCell className="py-4 text-titulos font-medium text-sm">
                    {formatCurrency(item.monto)}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      variant="secondary"
                      className={`rounded-full px-3 py-0.5 font-normal ${getBadgeStyle(
                        item.tipo,
                      )}`}
                    >
                      {item.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-right pr-6">
                    <div className="flex justify-end gap-1">
                      <Link href={`/expenses/details/${item.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/expenses/edit-expense/${item.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-100 cursor-pointer"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-subtitulos"
                >
                  No se encontraron gastos registrados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-subtitulos">
          Mostrando{" "}
          <span className="font-medium text-titulos">
            {Math.min(
              (currentPage - 1) * itemsPerPage + 1,
              filteredData.length,
            )}
          </span>{" "}
          a{" "}
          <span className="font-medium text-titulos">
            {Math.min(currentPage * itemsPerPage, filteredData.length)}
          </span>{" "}
          de{" "}
          <span className="font-medium text-titulos">
            {filteredData.length}
          </span>{" "}
          resultados
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm font-medium">
            Página {currentPage} de {Math.max(1, totalPages)}
          </span>

          <Button
            variant="outline"
            size="icon"
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
