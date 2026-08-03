export type TSalesStatus = "Completado" | "Pendiente" | "Enviado" | "Cancelado";
export type TSalesPlatform =
  | "Local"
  | "Cashea"
  | "Marketplace"
  | "MercadoLibre";

export type TCustomerType = "Cliente Final" | "Aliado" | "Distribuidor";

export const customerTypes: TCustomerType[] = [
  "Cliente Final",
  "Aliado",
  "Distribuidor",
];

export type TPaymentMethod =
  | "Efectivo"
  | "Transferencia"
  | "Trueque"
  | "Punto de Venta"
  | "Pago Móvil";

export const paymentMethods: TPaymentMethod[] = [
  "Efectivo",
  "Transferencia",
  "Trueque",
  "Punto de Venta",
  "Pago Móvil",
];

export interface TPayment {
  id?: string;
  amount: number;
  date: Date;
  method: TPaymentMethod;
  paymentType: "Venta Total" | "Abono";
}

export type TProductSaleItem = {
  productId: string;
  name: string;
  imageUrl: string;
  quantity: number;
  price: number;
  priceType: "Cash" | "Transfer";
  total: number;
};

export interface TSales {
  id: string;
  transactionId: string;
  date: string; // Formato YYYY-MM-DD
  customerName: string;
  platform: TSalesPlatform;
  totalAmount: number;
  status: TSalesStatus;
}

export type SalesQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: TSalesStatus;
  platform?: TSalesPlatform;
};
