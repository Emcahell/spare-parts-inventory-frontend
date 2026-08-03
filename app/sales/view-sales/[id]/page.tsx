"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, FileText, Download } from "lucide-react";
import { salesData } from "@/types";

export const runtime = "edge";

type TSalesStatus = "Completado" | "Pendiente" | "Enviado" | "Cancelado";
type TCustomerType = "Cliente Final" | "Aliado" | "Distribuidor";
type TPaymentMethod =
  | "Efectivo"
  | "Transferencia"
  | "Trueque"
  | "Punto de Venta"
  | "Pago Móvil";
type TPaymentType = "Venta Total" | "Abono";

interface TProductSaleItem {
  productId: string;
  name: string;
  sku: string;
  imageUrl: string;
  quantity: number;
  price: number;
  priceType: "Cash" | "Transfer";
  total: number;
  priceTransfer: number;
}

interface TPayment {
  id: string;
  amount: number;
  date: string;
  method: TPaymentMethod;
  paymentType: TPaymentType;
}

interface TSaleDetails {
  id: string;
  transactionId: string;
  date: string;

  customerType: TCustomerType;
  customerName: string;
  customerCedula: string;
  customerPhone: string;
  customerAddress: string;

  productsSold: TProductSaleItem[];

  paymentMethod: TPaymentMethod;
  referenceNumber: string;
  saleStatus: TSalesStatus;
  dueDate: string;
  salePlatform: string[];
  notes: string;

  truequeProductId: string | null;
  truequeQuantity: number;
  truequeNote: string;

  payments: TPayment[];
}

// Datos de venta simulada
const getBaseSaleDetails = (): Omit<
  TSaleDetails,
  "id" | "transactionId" | "date" | "customerName"
> => ({
  customerType: "Aliado",
  customerCedula: "V-12.345.678",
  customerPhone: "0412-1234567",
  customerAddress: "Av. Principal, Edificio Central, Apto 5A, Caracas",

  productsSold: [
    {
      productId: "p1",
      name: "Ergo-Comfort Mouse",
      sku: "EC-M-001",
      imageUrl: "https://placehold.co/60x60/14847e/ffffff?text=EA",
      quantity: 1,
      price: 74.99,
      priceType: "Cash",
      priceTransfer: 78.0,
      total: 74.99,
    },
    {
      productId: "p2",
      name: "Wireless Headphones",
      sku: "WH-H-003",
      imageUrl: "https://placehold.co/60x60/fcd34d/000000?text=WH",
      quantity: 2,
      price: 120.5,
      priceType: "Transfer",
      priceTransfer: 125.0,
      total: 250.0,
    },
  ],

  paymentMethod: "Transferencia",
  referenceNumber: "001927346",
  saleStatus: "Enviado",
  dueDate: "2024-11-15",
  salePlatform: ["Local"],
  notes:
    "El cliente solicitó envoltorio para regalo, envío programado para mañana.",

  truequeProductId: "abc",
  truequeQuantity: 1,
  truequeNote: "ninguna",

  payments: [
    {
      id: "pay1",
      amount: 150.0,
      date: "2024-10-25",
      method: "Transferencia",
      paymentType: "Abono",
    },
    {
      id: "pay2",
      amount: 50.0,
      date: "2024-10-26",
      method: "Efectivo",
      paymentType: "Abono",
    },
    {
      id: "pay3",
      amount: 100.0,
      date: "2024-10-28",
      method: "Pago Móvil",
      paymentType: "Abono",
    },
  ],
});

const getSaleDetails = (saleId: string): TSaleDetails | null => {
  const found = salesData.find(
    (s) => s.id === saleId || s.transactionId === saleId
  );

  if (!found) {
    return null;
  }

  const baseDetails = getBaseSaleDetails();

  return {
    ...baseDetails,
    id: found.id,
    transactionId: found.transactionId,
    date: found.date,
    customerName: found.customerName,
    salePlatform: [found.platform],
    saleStatus: found.status,
  };
};

export default function SaleDetailsPage() {
  const params = useParams();
  const saleId = params?.id as string;
  const sale = saleId ? getSaleDetails(saleId) : null;

  const totalAmount = sale
    ? sale.productsSold.reduce((sum, p) => sum + p.total, 0)
    : 0;
  const totalPaid = sale
    ? sale.payments.reduce((sum, p) => sum + p.amount, 0)
    : 0;
  const totalItems = sale
    ? sale.productsSold.reduce((sum, p) => sum + p.quantity, 0)
    : 0;
  const balancePending = totalAmount - totalPaid;

  if (!sale) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center">
        <h1 className="text-2xl font-bold">Venta no encontrada</h1>
        <p className="text-subtitulos mt-2">
          No se pudieron cargar los detalles de la venta con ID: {saleId}.
        </p>
      </div>
    );
  }

  const getUnitPrice = (item: TProductSaleItem): number => {
    return item.priceType === "Cash" ? item.price : item.priceTransfer;
  };

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Link
              href="/sales"
              className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
              title="Volver a Ventas"
            >
              <ChevronLeft className="w-6 h-6" /> Volver a Ventas
            </Link>
          </div>
          <Button
            className="bg-fondo-cards hover:bg-fondo border border-border-custom shadow-md text-subtitulos hover:text-titulos cursor-pointer"
            onClick={() => console.log("Exportar PDF/EXCEL")}
          >
            <Download className="h-5 w-5" />
            Exportar
          </Button>
        </div>

        <h1 className="text-2xl font-bold text-titulos mb-2">
          Detalles de Venta
        </h1>
        <CardDescription className="mb-8">
          Visualizando la información detallada para la venta{" "}
          <span className="font-semibold text-subtitulos">
            {sale.transactionId}
          </span>{" "}
          realizada el{" "}
          <span className="font-semibold text-subtitulos">{sale.date}</span>.
          <br />
          <span className="font-semibold text-subtitulos">
            Cliente: {sale.customerName}
          </span>
        </CardDescription>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-primary-blue text-center">
                Total Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary-blue text-center">
                {totalItems}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-fondo-cards border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-primary-blue text-center">
                Monto Total de Productos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary-blue text-center">
                ${totalAmount.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Información del Cliente */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">
              Información del Cliente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="col-span-1 space-y-1">
                <p className="font-semibold text-subtitulos">Tipo de Cliente</p>
                <p className="font-medium text-titulos">{sale.customerType}</p>
              </div>
              <div className="col-span-1 space-y-1">
                <p className="font-semibold text-subtitulos">Nombre</p>
                <p className="font-medium text-titulos">{sale.customerName}</p>
              </div>
              <div className="col-span-1 space-y-1">
                <p className="font-semibold text-subtitulos">Cédula</p>
                <p className="font-medium text-titulos">
                  {sale.customerCedula}
                </p>
              </div>
              <div className="col-span-1 space-y-1">
                <p className="font-semibold text-subtitulos">
                  Número de Teléfono
                </p>
                <p className="font-medium text-titulos">{sale.customerPhone}</p>
              </div>
              <div className="col-span-2 space-y-1">
                <p className="font-semibold text-subtitulos">Dirección</p>
                <p className="font-medium text-titulos">
                  {sale.customerAddress}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Productos Vendidos */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">
              Productos Vendidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sale.productsSold.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-3 border-b last:border-b-0"
              >
                <div className="flex items-center space-x-4">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={60}
                    height={60}
                    className="w-12 h-12 object-cover rounded-md shadow-sm"
                  />
                  <div>
                    <p className="font-semibold text-titulos">{item.name}</p>
                    <p className="text-sm text-subtitulos">
                      SKU: {item.sku} | Cantidad: <b>{item.quantity}</b>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-titulos">
                    ${getUnitPrice(item).toFixed(2)}
                  </p>
                  <p
                    className={`text-xs font-medium ${
                      item.priceType === "Cash"
                        ? "text-green-600"
                        : "text-indigo-600"
                    }`}
                  >
                    Precio {item.priceType}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Detalles de la Venta */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">
              Detalles de la Transacción
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 text-sm">
              <div className="space-y-1">
                <p className="font-semibold text-subtitulos">Método de Pago</p>
                <p className="font-medium text-titulos">{sale.paymentMethod}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-subtitulos">Fecha de Venta</p>
                <p className="font-medium text-titulos">{sale.date}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-subtitulos">Plataforma</p>
                <p className="font-medium text-titulos">
                  {sale.salePlatform.join(", ")}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-gray-500">Estado</p>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    sale.saleStatus === "Completado"
                      ? "bg-green-100 text-green-700"
                      : sale.saleStatus === "Pendiente"
                      ? "bg-yellow-100 text-yellow-700"
                      : sale.saleStatus === "Enviado"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {sale.saleStatus}
                </span>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Detalles de Trueque (si la venta fue con trueque) */}
            {sale.paymentMethod === "Trueque" && sale.truequeProductId && (
              <div className="mt-4 p-4 bg-primary-blue/10 rounded-lg">
                <h4 className="font-bold text-primary-blue mb-2 flex items-center">
                  <FileText className="h-4 w-4 mr-4" /> Detalles de Trueque
                </h4>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div>
                    <p className="font-semibold text-subtitulos">
                      Producto Recibido
                    </p>
                    <p className="font-medium text-titulos">
                      {sale.truequeProductId}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-subtitulos">Cantidad</p>
                    <p className="font-medium text-titulos">
                      {sale.truequeQuantity}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-subtitulos mt-3">
                  Notas de Recepción
                </p>
                <p className="italic text-subtitulos text-sm mt-1">
                  {sale.truequeNote}
                </p>
              </div>
            )}

            {/* Notas de la Venta */}
            <div className="mt-6">
              <p className="font-semibold text-subtitulos">
                Notas Adicionales de la Venta
              </p>
              <p className="italic text-subtitulos text-sm mt-1 border p-3 rounded-md bg-fondo">
                {sale.notes || "No hay notas adicionales."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Abonos Realizados */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">Abonos</CardTitle>
          </CardHeader>
          <CardContent>
            {sale.payments.length === 0 ? (
              <p className="text-center py-4 text-subtitulos italic text-sm">
                No se han registrado abonos para esta venta.
              </p>
            ) : (
              <Table>
                <TableBody>
                  <TableRow className="bg-gray-50 hover:bg-gray-50">
                    <TableCell className="font-bold text-titulos">
                      Monto
                    </TableCell>
                    <TableCell className="font-bold text-titulos">
                      Fecha
                    </TableCell>
                    <TableCell className="font-bold text-titulos">
                      Método de Pago
                    </TableCell>
                    <TableCell className="font-bold text-titulos">
                      Tipo
                    </TableCell>
                  </TableRow>
                  {sale.payments.map((payment) => (
                    <TableRow key={payment.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-titulos text-md">
                        ${payment.amount.toFixed(2)}
                      </TableCell>
                      <TableCell>{payment.date}</TableCell>
                      <TableCell>{payment.method}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            payment.paymentType === "Venta Total"
                              ? "bg-green-100 text-green-700"
                              : "bg-indigo-100 text-indigo-700"
                          }`}
                        >
                          {payment.paymentType}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <Separator className="my-4" />
            <div className="flex justify-end space-x-12 mt-4 text-sm">
              <div className="text-right">
                <p className="text-subtitulos font-semibold">
                  Total de la Venta:
                </p>
                <p className="text-subtitulos font-semibold">Abonado:</p>
                <p className="text-lg font-bold text-titulos mt-2">
                  Balance Pendiente:
                </p>
              </div>
              <div className="text-right">
                <p className="text-titulos font-semibold">
                  ${totalAmount.toFixed(2)}
                </p>
                <p className="text-green-600 font-semibold">
                  -${(totalAmount - balancePending).toFixed(2)}
                </p>
                <p
                  className={`text-lg font-extrabold mt-2 ${
                    balancePending > 0 ? "text-red-500" : "text-green-600"
                  }`}
                >
                  ${balancePending.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
