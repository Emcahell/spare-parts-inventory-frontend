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
  Calendar as CalendarIcon,
  Download,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { MOCK_FALLAS, Falla } from "@/types";

export default function FailuresPage() {
  const [data, setData] = useState<Falla[]>(MOCK_FALLAS);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = item.nombreProducto
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesDate = dateFilter
        ? format(item.fecha, "yyyy-MM-dd") === format(dateFilter, "yyyy-MM-dd")
        : true;

      return matchesSearch && matchesDate;
    });
  }, [data, search, dateFilter]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de eliminar esta falla?")) {
      setData((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="p-8 bg-fondo min-h-screen space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-titulos">Gestión de Fallas</h1>
        <Link href="/failures/add-failure">
          <Button className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer">
            <Plus className="h-4 w-4" /> Nueva Falla
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
          <Input
            placeholder="Buscar por nombre de producto..."
            className="pl-10 py-6 bg-fondo-cards border border-border-custom focus-visible:ring-primary-blue"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="text-subtitulos cursor-pointer h-12">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFilter
                  ? format(dateFilter, "MMM dd, yyyy")
                  : "Filtrar por Fechas"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={dateFilter}
                onSelect={setDateFilter}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            className="text-subtitulos h-12 cursor-pointer">
            <Download className="h-4 w-4" /> Exportar
          </Button>
        </div>
      </div>

      <div className="bg-fondo border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader className="bg-fondo">
            <TableRow>
              <TableHead className="w-[200px] font-bold text-xs text-subtitulos uppercase tracking-wider pl-6">
                Fecha
              </TableHead>
              <TableHead className="font-bold text-xs text-subtitulos uppercase tracking-wider">
                Nombre
              </TableHead>
              <TableHead className="font-bold text-xs text-subtitulos uppercase tracking-wider">
                Contador
              </TableHead>
              <TableHead className="font-bold text-xs text-subtitulos uppercase tracking-wider text-right pr-6">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((item) => (
                <TableRow
                  key={item.id}
                  className="bg-fondo-cards hover:bg-fondo">
                  <TableCell className="pl-6 text-subtitulos font-medium">
                    {format(item.fecha, "MMM dd, yyyy")}
                  </TableCell>
                  <TableCell className="font-medium text-titulos">
                    {item.nombreProducto}
                  </TableCell>
                  <TableCell className="text-titulos font-medium">
                    {item.contador}
                  </TableCell>
                  <TableCell className="text-center pr-6">
                    <div className="flex justify-end gap-2">
                      <Link href={`/failures/details/${item.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary-blue hover:text-primary-blue/80 hover:bg-primary-blue/10 cursor-pointer">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/failures/edit-failure/${item.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary-blue hover:text-primary-blue/80 hover:bg-primary-blue/10 cursor-pointer">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-500 hover:bg-red-100 cursor-pointer"
                        onClick={() => handleDelete(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-subtitulos">
                  No se encontraron fallas registradas.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-subtitulos">
          Mostrando{" "}
          <span className="font-bold">
            {Math.min(
              (currentPage - 1) * itemsPerPage + 1,
              filteredData.length
            )}
          </span>{" "}
          de{" "}
          <span className="font-bold">
            {Math.min(currentPage * itemsPerPage, filteredData.length)}
          </span>{" "}
          resultados.
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm font-medium text-titulos">
            Página <b>{currentPage}</b> de <b>{totalPages}</b>
          </span>

          <Button
            variant="ghost"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
