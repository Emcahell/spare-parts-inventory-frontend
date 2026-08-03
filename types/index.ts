import { SaleFormValues } from "@/schemas/sale-schema";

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

export const salesData: TSales[] = [
  {
    id: "s1",
    transactionId: "#SAL-20240501",
    date: "2024-05-01",
    customerName: "John Doe",
    platform: "Local",
    totalAmount: 149.98,
    status: "Completado",
  },
  {
    id: "s2",
    transactionId: "#SAL-20240428",
    date: "2024-04-28",
    customerName: "Jane Smith",
    platform: "MercadoLibre",
    totalAmount: 299.0,
    status: "Enviado",
  },
  {
    id: "s3",
    transactionId: "#SAL-20240425",
    date: "2024-04-25",
    customerName: "Mike Johnson",
    platform: "Cashea",
    totalAmount: 120.5,
    status: "Pendiente",
  },
  {
    id: "s4",
    transactionId: "#SAL-20240422",
    date: "2024-04-22",
    customerName: "Sarah Williams",
    platform: "Local",
    totalAmount: 199.99,
    status: "Cancelado",
  },
  {
    id: "s5",
    transactionId: "#SAL-20240420",
    date: "2024-04-20",
    customerName: "David Brown",
    platform: "Marketplace",
    totalAmount: 89.5,
    status: "Completado",
  },
  {
    id: "s6",
    transactionId: "#SAL-20240418",
    date: "2024-04-18",
    customerName: "Alice Green",
    platform: "Marketplace",
    totalAmount: 350.75,
    status: "Enviado",
  },
  {
    id: "s7",
    transactionId: "#SAL-20240415",
    date: "2024-04-15",
    customerName: "Bob White",
    platform: "Cashea",
    totalAmount: 50.0,
    status: "Completado",
  },
  {
    id: "s8",
    transactionId: "#SAL-20240412",
    date: "2024-04-12",
    customerName: "Charlie Black",
    platform: "Local",
    totalAmount: 88.88,
    status: "Pendiente",
  },
  {
    id: "s9",
    transactionId: "#SAL-20240410",
    date: "2024-04-10",
    customerName: "Diana Prince",
    platform: "MercadoLibre",
    totalAmount: 420.69,
    status: "Cancelado",
  },
  {
    id: "s10",
    transactionId: "#SAL-20240405",
    date: "2024-04-05",
    customerName: "Bruce Wayne",
    platform: "Local",
    totalAmount: 15.0,
    status: "Completado",
  },

  ...Array.from({ length: 25 }, (_, i) => ({
    id: `s${i + 11}`,
    transactionId: `#SAL-202403${String(30 - i).padStart(2, "0")}`,
    date: `2024-03-${String(30 - i).padStart(2, "0")}`,
    customerName: `Customer ${i + 11}`,
    platform: ["Local", "Cashea", "Marketplace", "MercadoLibre"][
      i % 4
    ] as TSalesPlatform,
    totalAmount: 100 + i * 5,
    status: ["Completado", "Pendiente", "Enviado", "Cancelado"][
      i % 4
    ] as TSalesStatus,
  })),
];

export const initialSaleData: SaleFormValues = {
  customerType: "Cliente Final",
  customerName: "",
  customerCedula: "",
  customerPhone: "",
  customerAddress: "",
  productsSold: [],
  paymentMethod: "Efectivo",
  referenceNumber: "",
  saleStatus: "Pendiente",
  dueDate: new Date(),
  salePlatform: ["Local"],
  notes: "",
  truequeProductId: "",
  truequeQuantity: 0,
  truequeNote: "",
  payments: [],
};

// Modulo Pedidos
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

export const mockProducts: TProduct[] = [
  { id: "p1", name: "Teclado Mecánico RGB", sku: "KM-700", price: 45.0 },
  {
    id: "p2",
    name: "Mouse Inalámbrico Ergonómico",
    sku: "ME-301",
    price: 15.5,
  },
  { id: "p3", name: 'Monitor LED 27"', sku: "ML-270", price: 180.0 },
  { id: "p4", name: "Cámara Web HD", sku: "CW-105", price: 25.0 },
];

export const mockProviders: TProvider[] = [
  {
    id: "provA",
    name: "Global Tech Supplies",
    contactName: "Coriolanus Snow",
    email: "snow@globaltech.com",
  },
  {
    id: "provB",
    name: "Hardware Zone Latam",
    contactName: "Beete Latier",
    email: "beete@hardwarezone.com",
  },
  {
    id: "provC",
    name: "Componentes J&J",
    contactName: "Johana Mason",
    email: "johana@jjcomponents.com",
  },
];

export const mockOrders: TOrder[] = [
  {
    id: "o1",
    orderId: "#ORD-001",
    orderDate: "2024-05-20",
    confirmationDate: "2024-05-21",
    providerId: "provA",
    providerName: "Global Tech Supplies",
    totalItems: 15,
    status: "Completado",
    items: [
      {
        productId: "p1",
        productName: "Teclado Mecánico RGB",
        sku: "KM-700",
        quantityOrdered: 10,
        quantityReceived: 10,
      },
      {
        productId: "p2",
        productName: "Mouse Inalámbrico Ergonómico",
        sku: "ME-301",
        quantityOrdered: 5,
        quantityReceived: 5,
      },
    ],
  },
  {
    id: "o2",
    orderId: "#ORD-002",
    orderDate: "2024-05-18",
    confirmationDate: "2024-05-19",
    providerId: "provB",
    providerName: "Hardware Zone Latam",
    totalItems: 8,
    status: "Pendiente",
    items: [
      {
        productId: "p2",
        productName: "Mouse Inalámbrico Ergonómico",
        sku: "ME-301",
        quantityOrdered: 8,
        quantityReceived: 0,
      },
    ],
  },
  {
    id: "o3",
    orderId: "#ORD-003",
    orderDate: "2024-05-15",
    confirmationDate: "2024-05-16",
    providerId: "provC",
    providerName: "Componentes J&J",
    totalItems: 25,
    status: "Enviado",
    items: [
      {
        productId: "p3",
        productName: 'Monitor LED 27"',
        sku: "ML-270",
        quantityOrdered: 25,
        quantityReceived: 0,
      },
    ],
  },
  {
    id: "o4",
    orderId: "#ORD-004",
    orderDate: "2024-05-12",
    confirmationDate: "2024-05-13",
    providerId: "provA",
    providerName: "Global Tech Supplies",
    totalItems: 30,
    status: "Completado",
    items: [
      {
        productId: "p1",
        productName: "Teclado Mecánico RGB",
        sku: "KM-700",
        quantityOrdered: 30,
        quantityReceived: 30,
      },
    ],
  },
  {
    id: "o5",
    orderId: "#ORD-005",
    orderDate: "2024-05-10",
    confirmationDate: null,
    providerId: "provB",
    providerName: "Hardware Zone Latam",
    totalItems: 5,
    status: "Cancelado",
    items: [
      {
        productId: "p4",
        productName: "Cámara Web HD",
        sku: "CW-105",
        quantityOrdered: 5,
        quantityReceived: 0,
      },
    ],
  },
];

// Deudas Module
export type DebtType = "Por Cobrar" | "Por Pagar";
export type DebtStatus = "Paid" | "Partially Paid" | "Outstanding" | "Overdue";

export interface TDebt {
  id: string;
  debtorName: string;
  amountOwed: number;
  amountPaid: number;
  type: DebtType;
  dueDate: string; // YYYY-MM-DD
  status: DebtStatus;
  notes: string;
  payments: { amount: number; date: string }[];
}

const baseMockDebts: TDebt[] = [
  {
    id: "d1",
    debtorName: "Peeta Mellark",
    amountOwed: 75.5,
    amountPaid: 0.0,
    type: "Por Cobrar",
    dueDate: "2024-05-15",
    status: "Overdue",
    notes: "Venta de repuestos urgentes.",
    payments: [],
  },
  {
    id: "d2",
    debtorName: "Primrose",
    amountOwed: 250.0,
    amountPaid: 0.0,
    type: "Por Cobrar",
    dueDate: "2024-06-01",
    status: "Outstanding",
    notes: "Servicio de mantenimiento completo.",
    payments: [],
  },
  {
    id: "d3",
    debtorName: "Burdock Everdeen",
    amountOwed: 120.0,
    amountPaid: 60.0,
    type: "Por Pagar",
    dueDate: "2024-05-20",
    status: "Partially Paid",
    notes: "Suministro de insumos de limpieza.",
    payments: [{ amount: 60.0, date: "2024-05-10" }],
  },
  {
    id: "d4",
    debtorName: "Cinna",
    amountOwed: 30.25,
    amountPaid: 30.25,
    type: "Por Pagar",
    dueDate: "2024-04-30",
    status: "Paid",
    notes: "Pago de pequeña comisión.",
    payments: [{ amount: 30.25, date: "2024-04-30" }],
  },
  {
    id: "d5",
    debtorName: "Gale Hawthorne",
    amountOwed: 500.0,
    amountPaid: 0.0,
    type: "Por Cobrar",
    dueDate: "2024-05-25",
    status: "Outstanding",
    notes: "Venta de equipo electrónico.",
    payments: [],
  },
];

export const mockDebts: TDebt[] = baseMockDebts;

// negociantes
export type PartnerType =
  | "Aliado Comercial"
  | "Persona de Confianza"
  | "Proveedor"
  | "Cliente";

export interface Negociante {
  id: string;
  nombre: string;
  tipo: PartnerType;
  cedulaRif: string;
  direccion: string;
  telefono: string;
  email: string;
}

export const mockNegociantes: Negociante[] = [
  {
    id: "1",
    nombre: "Comercial ABC",
    tipo: "Aliado Comercial",
    cedulaRif: "J-12345678-9",
    direccion: "Av. Principal, Edif. Centro, Piso 1, Local 1",
    telefono: "+58 212-555-0101",
    email: "contacto@abc.com",
  },
  {
    id: "2",
    nombre: "Distribuidora XYZ",
    tipo: "Aliado Comercial",
    cedulaRif: "J-98765432-1",
    direccion: "Calle Industrial, Galpón 5, Zona Industrial",
    telefono: "+58 212-555-0202",
    email: "info@xyzdist.com",
  },
  {
    id: "3",
    nombre: "Peeta Mellark",
    tipo: "Persona de Confianza",
    cedulaRif: "V-12.345.678",
    direccion: "Residencias El Sol, Torre A, Apto. 10-B",
    telefono: "+58 412-555-0303",
    email: "peeta.mellark12@email.com",
  },
  {
    id: "4",
    nombre: "Proveedor A",
    tipo: "Proveedor",
    cedulaRif: "J-55555555-5",
    direccion: "Parque Tecnológico, Edif. Beta, Oficina 202",
    telefono: "+58 212-555-0404",
    email: "ventas@proveedora.com",
  },
  {
    id: "5",
    nombre: "Proveedor B",
    tipo: "Proveedor",
    cedulaRif: "J-66666666-6",
    direccion: "Centro Comercial Norte, Nivel Mezzanina, L-50",
    telefono: "+58 212-555-0505",
    email: "pedidos@proveedorb.net",
  },
  {
    id: "6",
    nombre: "Primrose Everdeen",
    tipo: "Cliente",
    cedulaRif: "V-20.123.456",
    direccion: "Urb. Las Acacias, Calle 3, Casa #15",
    telefono: "+58 414-555-0606",
    email: "prim.green@gmail.com",
  },
  {
    id: "7",
    nombre: "Finnick Odair",
    tipo: "Cliente",
    cedulaRif: "V-18.789.012",
    direccion: "Av. Libertador, Edif. Miranda, Apto. 5-C",
    telefono: "+58 416-555-0707",
    email: "finnick.odair@hotmail.com",
  },
  {
    id: "8",
    nombre: "Comercial ABC",
    tipo: "Aliado Comercial",
    cedulaRif: "J-12345678-9",
    direccion: "Av. Principal, Edif. Centro, Piso 1, Local 1",
    telefono: "+58 212-555-0101",
    email: "contacto@abc.com",
  },
  {
    id: "9",
    nombre: "Distribuidora XYZ",
    tipo: "Aliado Comercial",
    cedulaRif: "J-98765432-1",
    direccion: "Calle Industrial, Galpón 5, Zona Industrial",
    telefono: "+58 212-555-0202",
    email: "info@xyzdist.com",
  },
  {
    id: "10",
    nombre: "Sejanus Phlint",
    tipo: "Persona de Confianza",
    cedulaRif: "V-12.345.678",
    direccion: "Residencias El Sol, Torre A, Apto. 10-B",
    telefono: "+58 412-555-0303",
    email: "sejanus.p@email.com",
  },
  {
    id: "11",
    nombre: "Proveedor A",
    tipo: "Proveedor",
    cedulaRif: "J-55555555-5",
    direccion: "Parque Tecnológico, Edif. Beta, Oficina 202",
    telefono: "+58 212-555-0404",
    email: "ventas@proveedora.com",
  },
  {
    id: "12",
    nombre: "Proveedor B",
    tipo: "Proveedor",
    cedulaRif: "J-66666666-6",
    direccion: "Centro Comercial Norte, Nivel Mezzanina, L-50",
    telefono: "+58 212-555-0505",
    email: "pedidos@proveedorb.net",
  },
  {
    id: "13",
    nombre: "Asterid March",
    tipo: "Cliente",
    cedulaRif: "V-20.123.456",
    direccion: "Urb. Las Acacias, Calle 3, Casa #15",
    telefono: "+58 414-555-0606",
    email: "asterid.march@gmail.com",
  },
  {
    id: "14",
    nombre: "Tam Amber",
    tipo: "Cliente",
    cedulaRif: "V-18.789.012",
    direccion: "Av. Libertador, Edif. Miranda, Apto. 5-C",
    telefono: "+58 416-555-0707",
    email: "amber.covey@hotmail.com",
  },
];

// fallas module
export interface Falla {
  id: string;
  nombreProducto: string;
  fecha: Date;
  contador: number;
  notas?: string;
}

export const MOCK_FALLAS: Falla[] = [
  {
    id: "1",
    nombreProducto: "Producto Alfa",
    fecha: new Date(2024, 4, 21),
    contador: 5,
    notas: "Falla intermitente en encendido.",
  },
  {
    id: "2",
    nombreProducto: "Producto Beta",
    fecha: new Date(2024, 4, 20),
    contador: 3,
    notas: "Pantalla parpadea.",
  },
  {
    id: "3",
    nombreProducto: "Producto Gamma",
    fecha: new Date(2024, 4, 19),
    contador: 8,
    notas: "",
  },
  {
    id: "4",
    nombreProducto: "Producto Delta",
    fecha: new Date(2024, 4, 18),
    contador: 1,
    notas: "Sobrecalentamiento.",
  },
  {
    id: "5",
    nombreProducto: "Producto Epsilon",
    fecha: new Date(2024, 4, 17),
    contador: 12,
    notas: "Error de software v2.1.",
  },
  {
    id: "6",
    nombreProducto: "Producto Alfa",
    fecha: new Date(2024, 4, 21),
    contador: 5,
    notas: "Falla intermitente en encendido.",
  },
  {
    id: "7",
    nombreProducto: "Producto Beta",
    fecha: new Date(2024, 4, 20),
    contador: 3,
    notas: "Pantalla parpadea.",
  },
  {
    id: "8",
    nombreProducto: "Producto Gamma",
    fecha: new Date(2024, 4, 19),
    contador: 8,
    notas: "",
  },
  {
    id: "9",
    nombreProducto: "Producto Delta",
    fecha: new Date(2024, 4, 18),
    contador: 1,
    notas: "Sobrecalentamiento.",
  },
  {
    id: "10",
    nombreProducto: "Producto Epsilon",
    fecha: new Date(2024, 4, 17),
    contador: 12,
    notas: "Error de software v2.1.",
  },
];

// Gastos (Expenses) Module
export type ExpenseType = "Operativo" | "Personal";

export interface Gasto {
  id: string;
  nombre: string;
  fecha: Date;
  monto: number;
  tipo: ExpenseType;
  notas?: string;
}

export const MOCK_GASTOS: Gasto[] = [
  {
    id: "1",
    nombre: "Alquiler de Oficina",
    fecha: new Date(2024, 6, 15),
    monto: 1200.0,
    tipo: "Operativo",
    notas: "Pago mensual julio",
  },
  {
    id: "2",
    nombre: "Salario Gale Hawthorne",
    fecha: new Date(2024, 6, 14),
    monto: 850.0,
    tipo: "Personal",
    notas: "Quincena 1",
  },
  {
    id: "3",
    nombre: "Servicios Públicos",
    fecha: new Date(2024, 6, 12),
    monto: 250.75,
    tipo: "Operativo",
    notas: "Luz y Agua",
  },
  {
    id: "4",
    nombre: "Licencia de Software",
    fecha: new Date(2024, 6, 10),
    monto: 50.0,
    tipo: "Operativo",
    notas: "Suscripción Adobe",
  },
  {
    id: "5",
    nombre: "Adelanto Salario Asterid",
    fecha: new Date(2024, 6, 9),
    monto: 150.0,
    tipo: "Personal",
    notas: "Préstamo",
  },
  {
    id: "6",
    nombre: "Internet Fibra",
    fecha: new Date(2024, 6, 8),
    monto: 45.0,
    tipo: "Operativo",
  },
  {
    id: "7",
    nombre: "Café e Insumos",
    fecha: new Date(2024, 6, 5),
    monto: 30.0,
    tipo: "Operativo",
  },
];

export const SALES_COMPARISON_DATA = [
  { month: "Ene", sales2023: 12000, sales2024: 15000 },
  { month: "Feb", sales2023: 19000, sales2024: 22000 },
  { month: "Mar", sales2023: 15000, sales2024: 18000 },
  { month: "Abr", sales2023: 25000, sales2024: 28000 },
  { month: "May", sales2023: 22000, sales2024: 26000 },
  { month: "Jun", sales2023: 30000, sales2024: 34000 },
  { month: "Jul", sales2023: 28000, sales2024: 32000 },
  { month: "Ago", sales2023: 35000, sales2024: 39000 },
  { month: "Sep", sales2023: 32000, sales2024: 37000 },
  { month: "Oct", sales2023: 40000, sales2024: 44000 },
  { month: "Nov", sales2023: 38000, sales2024: 42000 },
  { month: "Dic", sales2023: 45000, sales2024: 50000 },
];

export const GENERAL_BALANCE_DATA = [
  { month: "Ene", balance: 5000, sales: 12000 },
  { month: "Feb", balance: 6000, sales: 19000 },
  { month: "Mar", balance: 4500, sales: 15000 },
  { month: "Abr", balance: 8000, sales: 25000 },
  { month: "May", balance: 7500, sales: 22000 },
  { month: "Jun", balance: 9500, sales: 30000 },
];

export const ALLIES_BALANCE_DATA = [
  { month: "Ene", balance: 2000, sales: 4000 },
  { month: "Feb", balance: 2500, sales: 5500 },
  { month: "Mar", balance: 1800, sales: 4800 },
  { month: "Abr", balance: 3500, sales: 7500 },
  { month: "May", balance: 3200, sales: 7200 },
  { month: "Jun", balance: 4000, sales: 9000 },
];

export const GOALS_DATA = {
  weekly: { current: 3750, target: 5000, percentage: 75 },
  monthly: { current: 16200, target: 20000, percentage: 81 },
  annual: { current: 195500, target: 240000, percentage: 81.4 },
};
