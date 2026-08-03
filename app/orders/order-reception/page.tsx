"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { CheckCircle, Truck, Box, ChevronLeft } from "lucide-react";
import { mockOrders, TOrderItem } from "@/types";

interface QuantityStatusMessage {
  type: "less" | "greater";
  message: string;
}

function OrderReceptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const order = orderId ? mockOrders.find((o) => o.id === orderId) : undefined;

  const initialReceptionData: TOrderItem[] = useMemo(() => {
    return order
      ? order.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          sku: item.sku,
          quantityOrdered: item.quantityOrdered,
          quantityReceived:
            item.quantityReceived > 0
              ? item.quantityReceived
              : item.quantityOrdered,
        }))
      : [];
  }, [order]);

  const [receptionData, setReceptionData] =
    useState<TOrderItem[]>(initialReceptionData);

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

  const isCompleted = order.status === "Completado";

  const handleQuantityChange = (productId: string, value: string) => {
    const received = parseInt(value) || 0;

    setReceptionData((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          const validatedReceived = Math.min(received, item.quantityOrdered);
          return { ...item, quantityReceived: validatedReceived };
        }
        return item;
      })
    );
  };

  const handleConfirmReception = () => {
    const hasChanges = receptionData.some(
      (item, index) =>
        item.quantityReceived !== initialReceptionData[index].quantityReceived
    );

    if (!hasChanges && isCompleted) {
      alert(
        "El pedido ya está Completado y no se detectaron cambios en la recepción."
      );
      router.push("/orders");
      return;
    }

    const totalItemsReceived = receptionData.reduce(
      (sum, item) => sum + item.quantityReceived,
      0
    );
    const totalItemsOrdered = receptionData.reduce(
      (sum, item) => sum + item.quantityOrdered,
      0
    );

    let newStatus = order.status;
    if (totalItemsReceived === totalItemsOrdered) {
      newStatus = "Completado";
    } else if (totalItemsReceived > 0) {
      newStatus = "Completado";
    } else {
    }

    console.log(`Confirmando recepción del Pedido ${order.orderId}...`);
    console.log("Datos de recepción:", receptionData);
    console.log("Nuevo estado:", newStatus);

    alert(
      `¡Recepción de Pedido ${order.orderId} confirmada! Nuevo estado: ${newStatus}.`
    );
    router.push("/orders");
  };

  const allMatch = receptionData.every(
    (item) => item.quantityReceived === item.quantityOrdered
  );

  const getQuantityStatus = (): QuantityStatusMessage[] => {
    const statusMessages: QuantityStatusMessage[] = [];

    receptionData.forEach((item) => {
      if (item.quantityReceived < item.quantityOrdered) {
        statusMessages.push({
          type: "less",
          message: `La cantidad recibida es menor a la cantidad pedida para ${item.productName}`,
        });
      } else if (item.quantityReceived > item.quantityOrdered) {
        statusMessages.push({
          type: "greater",
          message: `La cantidad recibida es mayor a la pedida para ${item.productName}`,
        });
      }
    });

    return statusMessages;
  };

  const quantityStatus = getQuantityStatus();

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/orders"
          className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
          title="Volver a Pedidos">
          <ChevronLeft className="w-6 h-6" /> Volver a Pedidos
        </Link>
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-titulos">
            Recepción de Pedido {order.orderId}
          </h1>
          <Button
            className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
            onClick={handleConfirmReception}>
            {isCompleted ? "Guardar Cambios" : "Confirmar Recepción"}
          </Button>
        </div>
        <CardDescription className="mb-8 text-subtitulos">
          Confirma las cantidades recibidas del proveedor para cada producto.
        </CardDescription>

        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center space-x-2">
            <Truck className="h-5 w-5 text-primary-blue" />
            <CardTitle className="text-xl text-titulos">
              Productos del Pedido
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-fondo hover:bg-fondo">
                  <TableHead className="text-subtitulos">PRODUCTO</TableHead>
                  <TableHead className="text-right w-[200px] text-subtitulos">
                    CANTIDAD RECIBIDA / PEDIDA
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receptionData.map((item) => (
                  <TableRow key={item.productId} className="hover:bg-fondo">
                    <TableCell className="font-medium text-titulos">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end items-center space-x-2">
                        <Input
                          type="number"
                          min="0"
                          max={item.quantityOrdered}
                          value={item.quantityReceived}
                          onChange={(e) =>
                            handleQuantityChange(item.productId, e.target.value)
                          }
                          className="w-20 text-right order-border-custom focus-visible:ring-primary-blue"
                        />
                        <span className="text-sm text-subtitulos">
                          {" "}
                          / {item.quantityOrdered}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Mensaje de Resumen */}
        <div className="mt-6 p-4 rounded-lg border bg-fondo-cards">
          {allMatch ? (
            <p className="flex items-center text-green-600 font-semibold">
              <CheckCircle className="h-5 w-5 mr-2" /> ¡Todas las cantidades
              coinciden con el pedido!
            </p>
          ) : (
            <div className="space-y-2">
              <p className="flex items-center text-yellow-600 font-semibold">
                <Box className="h-5 w-5 mr-2" /> Hay diferencias entre la
                cantidad pedida y la recibida:
              </p>
              {quantityStatus.map((status, index) => (
                <p
                  key={index}
                  className={`ml-7 text-sm ${
                    status.type === "less" ? "text-orange-600" : "text-blue-600"
                  }`}>
                  • {status.message}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrderReceptionPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Cargando...</div>}>
      <OrderReceptionContent />
    </Suspense>
  );
}
