export type OrderStatus = "Completado" | "Pendiente" | "Enviado" | "Cancelado";

export interface TProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
}

export interface TProvider {
  id: string;
  name: string;
  contactName: string;
  email: string;
}

export interface TOrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantityOrdered: number;
  quantityReceived: number;
}

export interface TOrder {
  id: string;
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  confirmationDate: string | null; // YYYY-MM-DD
  providerId: string;
  providerName: string;
  totalItems: number;
  status: OrderStatus;
  items: TOrderItem[];
}

export type OrdersQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus;
};
