"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Hash,
  Box,
  Truck,
  ChevronLeft,
  Download,
} from "lucide-react";
import { mockOrders, OrderStatus } from "@/types";

const STATUS_COLORS: Record<OrderStatus, string> = {
  Completado: "bg-green-100 text-green-500",
  Pendiente: "bg-yellow-100 text-yellow-700",
  Enviado: "bg-blue-100 text-blue-500",
  Cancelado: "bg-red-100 text-red-500",
};

function OrderDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("id");

  if (!orderId) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl text-red-600">
          Error: No se ha proporcionado un ID de pedido.
        </h2>
        <Button onClick={() => router.push("/orders")} className="mt-4">
          Volver a la lista
        </Button>
      </div>
    );
  }

  const order = mockOrders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl text-red-600">Error: Pedido no encontrado.</h2>
        <Button onClick={() => router.push("/orders")} className="mt-4">
          Volver a la lista
        </Button>
      </div>
    );
  }

  const handleConfirmPedido = () => {
    router.push(`/orders/order-reception?id=${order.id}`);
  };

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Link
          href="/orders"
          className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
          title="Volver a Pedidos">
          <ChevronLeft className="w-6 h-6" /> Volver a Pedidos
        </Link>
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-extrabold text-titulos">
            Pedido {order.orderId}
          </h1>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              className="text-subtitulos hover:bg-fondo cursor-pointer"
              onClick={() => alert("Simulación: Exportando PDF/CSV.")}>
              <Download className="h-5 w-5 mr-2" />
              Exportar
            </Button>
            <Button
              className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
              onClick={handleConfirmPedido}
              disabled={
                order.status === "Completado" || order.status === "Cancelado"
              }
              title={
                order.status === "Completado"
                  ? "El pedido ya fue completado"
                  : "Confirmar y proceder a recepción"
              }>
              Confirmar Pedido y Recepción
            </Button>
          </div>
        </div>
        <CardDescription className="mb-8 text-subtitulos">
          Detalles del pedido a proveedor.
        </CardDescription>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Card detalles del pedido */}
          <Card>
            <CardHeader className="flex flex-row items-center space-x-2">
              <Hash className="h-5 w-5 text-primary-blue" />
              <CardTitle className="text-lg text-titulos">
                Detalles del Pedido
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong className="text-titulos">ID de Pedido:</strong>{" "}
                <span className="font-mono text-subtitulos">
                  {order.orderId}
                </span>
              </p>
              <p>
                <strong className="text-titulos">Fecha Pedido:</strong>{" "}
                <span className="text-subtitulos">{order.orderDate}</span>
              </p>
              <p>
                <strong className="text-titulos">Fecha Confirmación:</strong>{" "}
                <span className="text-subtitulos">
                  {order.confirmationDate || "Pendiente"}
                </span>
              </p>
              <p className="flex items-center">
                <strong className="text-titulos">Estado:</strong>
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    STATUS_COLORS[order.status]
                  }`}>
                  {order.status}
                </span>
              </p>
            </CardContent>
          </Card>

          {/* Card proveedor */}
          <Card>
            <CardHeader className="flex flex-row items-center space-x-2">
              <Truck className="h-5 w-5 text-primary-blue" />
              <CardTitle className="text-lg text-titulos">Proveedor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong className="text-titulos">Nombre:</strong>{" "}
                <span className="text-subtitulos">{order.providerName}</span>
              </p>
              <p>
                <strong className="text-titulos">Dirección</strong>{" "}
                <span className="text-subtitulos">
                  Calle Jose Arcadio, Macondo.
                </span>
              </p>
              <p>
                <strong className="text-titulos">Correo:</strong>{" "}
                <span className="text-subtitulos">
                  contacto@{order.providerName.toLowerCase().replace(/\s/g, "")}
                  .com
                </span>
              </p>
            </CardContent>
          </Card>

          {/* Card resumen de productos */}
          <Card>
            <CardHeader className="flex flex-row items-center space-x-2">
              <Box className="h-5 w-5 text-primary-blue" />
              <CardTitle className="text-lg text-titulos">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong className="text-titulos">
                  Total de Productos Únicos:
                </strong>{" "}
                <span className="text-subtitulos">{order.items.length}</span>
              </p>
              <p>
                <strong className="text-titulos">
                  Total de Items Pedidos:
                </strong>{" "}
                <span className="text-subtitulos">{order.totalItems}</span>
              </p>
              <p>
                <strong className="text-titulos">
                  Total Recibido (Completado):
                </strong>{" "}
                <span className="text-subtitulos">
                  {order.status === "Completado" ? order.totalItems : 0}
                </span>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabla de Productos del Pedido */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">
              Productos en el Pedido
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-fondo hover:bg-fondo">
                  <TableHead className="text-subtitulos">PRODUCTO</TableHead>
                  <TableHead className="text-subtitulos">SKU</TableHead>
                  <TableHead className="text-right text-subtitulos">
                    CANTIDAD PEDIDA
                  </TableHead>
                  <TableHead className="text-right text-subtitulos">
                    CANTIDAD RECIBIDA
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item, index) => (
                  <TableRow key={index} className="hover:bg-fondo">
                    <TableCell className="font-medium text-titulos">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-sm text-subtitulos">
                      {item.sku}
                    </TableCell>
                    <TableCell className="text-right font-medium text-titulos">
                      {item.quantityOrdered}
                    </TableCell>
                    <TableCell className="text-right text-green-600 font-medium">
                      {item.quantityReceived}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableRow className="bg-fondo font-bold border-t-2">
                <TableCell colSpan={2} className="text-titulos">
                  Total de Items
                </TableCell>
                <TableCell className="text-right text-titulos">
                  {order.totalItems}
                </TableCell>
                <TableCell className="text-right text-titulos">
                  {order.items.reduce((sum, i) => sum + i.quantityReceived, 0)}
                </TableCell>
              </TableRow>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Cargando...</div>}>
      <OrderDetailsContent />
    </Suspense>
  );
}
