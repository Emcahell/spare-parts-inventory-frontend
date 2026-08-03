"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { mockOrders, OrderStatus } from "@/types";

const STATUS_OPTIONS: OrderStatus[] = [
  "Completado",
  "Pendiente",
  "Enviado",
  "Cancelado",
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Completado: "bg-green-100 text-green-500",
  Pendiente: "bg-yellow-100 text-yellow-700",
  Enviado: "bg-blue-100 text-blue-500",
  Cancelado: "bg-red-100 text-red-500",
};

export default function OrdersList() {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "Todos">(
    "Todos"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const itemsPerPage = 5;

  const allStatuses = ["Todos", ...STATUS_OPTIONS];
  const activeStatusFilter = filterStatus;

  const filteredOrders = useMemo(() => {
    let orders = mockOrders;

    if (filterStatus !== "Todos") {
      orders = orders.filter((o) => o.status === filterStatus);
    }

    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderId.toLowerCase().includes(lowerCaseSearch) ||
          o.providerName.toLowerCase().includes(lowerCaseSearch)
      );
    }

    if (dateFilter) {
      orders = orders.filter((o) => o.orderDate === dateFilter);
    }

    return orders;
  }, [filterStatus, searchTerm, dateFilter]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredOrders.slice(start, end);
  }, [filteredOrders, currentPage, itemsPerPage]);

  const handleDelete = (orderId: string, id: string) => {
    alert(`Pedido ${orderId} con ID ${id} eliminado.`);
  };

  const handleAction = (
    mode: "edit" | "details" | "reception",
    orderId: string
  ) => {
    if (mode === "details") {
      router.push(`/orders/orders-details?id=${orderId}`);
    } else if (mode === "edit") {
      router.push(`/orders/edit-order/${orderId}`);
    } else if (mode === "reception") {
      router.push(`/orders/order-reception?id=${orderId}`);
    }
  };

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-extrabold text-titulos">
            Pedidos a Proveedores
          </h1>
          <div className="flex space-x-3">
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
                          setFilterStatus(status as OrderStatus | "Todos");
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
              className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
              onClick={() => router.push("/orders/add-order")}
            >
              <Plus className="h-5 w-5 mr-2" />
              Nuevo Pedido
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
            <Input
              placeholder="Buscar por ID o proveedor..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 py-6 h-11 text-base bg-fondo-cards border-border-custom focus-visible:ring-primary-blue "
            />
          </div>
          <div className="relative w-full md:w-56">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-12 text-base text-subtitulos bg-fondo-cards hover:bg-fondo cursor-pointer"
            />
          </div>
        </div>

        <Card className="shadow-md pt-0 bg-fondo-cards border border-border-custom">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-fondo hover:bg-fondo">
                  <TableHead className="text-subtitulos">
                    ID DE PEDIDO
                  </TableHead>
                  <TableHead className="text-subtitulos">
                    FECHA PEDIDO
                  </TableHead>
                  <TableHead className="text-subtitulos">
                    FECHA CONFIRMACIÓN PEDIDO
                  </TableHead>
                  <TableHead className="text-subtitulos">PROVEEDOR</TableHead>
                  <TableHead className="text-subtitulos">
                    TOTAL DE ITEMS
                  </TableHead>
                  <TableHead className="text-subtitulos">ESTADO</TableHead>
                  <TableHead className="text-center w-[120px] text-subtitulos">
                    ACCIONES
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedOrders.length > 0 ? (
                  paginatedOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-fondo">
                      <TableCell className="font-semibold text-titulos">
                        {order.orderId}
                      </TableCell>
                      <TableCell className="text-sm text-subtitulos">
                        {order.orderDate}
                      </TableCell>
                      <TableCell className="text-sm text-subtitulos">
                        {order.confirmationDate || "-"}
                      </TableCell>
                      <TableCell className="font-medium text-titulos">
                        {order.providerName}
                      </TableCell>
                      <TableCell className="text-titulos font-medium">
                        {order.totalItems}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_COLORS[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-center space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleAction("details", order.id)}
                          className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                          title="Ver Detalles"
                        >
                          <Eye className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleAction("edit", order.id)}
                          className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                          title="Editar Pedido"
                        >
                          <Pencil className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(order.orderId, order.id)}
                          className="text-red-500 hover:text-red-500 hover:bg-red-100 cursor-pointer"
                          title="Eliminar Pedido"
                        >
                          <Trash2 className="h-5 w-5" />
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
                      No se encontraron pedidos que coincidan con los filtros.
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
            Mostrando <b>{Math.min(itemsPerPage, paginatedOrders.length)}</b> de{" "}
            <b>{filteredOrders.length}</b> resultados.
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium text-titulos">
              Página <b>{currentPage}</b> de <b>{totalPages}</b>
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages || totalPages === 0}
              className="border-border-custom text-primary-blue hover:text-primary-blue hover:bg-fondo cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
