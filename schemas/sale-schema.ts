import * as z from "zod";

// Esquema para un solo abono
const PaymentSchema = z.object({
  id: z.string().optional(),
  amount: z.coerce
    .number()
    .min(0.01, { message: "El monto debe ser mayor a 0." }),
  date: z.preprocess((arg: unknown) => {
    if (arg instanceof Date) return arg;
    if (typeof arg === "string" || typeof arg === "number") {
      return new Date(arg);
    }
    return arg;
  }, z.date()),
  method: z.enum([
    "Efectivo",
    "Transferencia",
    "Trueque",
    "Punto de Venta",
    "Pago Móvil",
  ]),
  paymentType: z.enum(["Venta Total", "Abono"]),
});

// Esquema para un producto vendido
const ProductSaleItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  quantity: z.coerce
    .number()
    .min(1, { message: "La cantidad debe ser al menos 1." }),
  price: z.coerce
    .number()
    .min(0, { message: "El precio no puede ser negativo." }),
  priceType: z.enum(["Cash", "Transfer"]),
  total: z.coerce.number(),
});

// Esquema principal del formulario de venta
export const SaleFormSchema = z
  .object({
    // Cliente
    customerType: z.enum(["Cliente Final", "Aliado", "Distribuidor"]),
    customerName: z
      .string()
      .min(3, { message: "El nombre del cliente es obligatorio." }),
    customerCedula: z.string().min(5, { message: "La cédula es obligatoria." }),
    customerPhone: z
      .string()
      .min(7, { message: "El teléfono es obligatorio." }),
    customerAddress: z
      .string()
      .min(5, { message: "La dirección es obligatoria." }),

    // Productos vendidos
    productsSold: z.array(ProductSaleItemSchema).min(1, {
      message: "Debe añadir al menos un producto a la venta.",
    }),

    // Detalles de Venta
    paymentMethod: z.enum([
      "Efectivo",
      "Transferencia",
      "Trueque",
      "Punto de Venta",
      "Pago Móvil",
    ]),
    referenceNumber: z.string().optional(),
    saleStatus: z.enum(["Completado", "Pendiente", "Enviado", "Cancelado"]),
    dueDate: z.preprocess((arg: unknown) => {
      if (arg instanceof Date) return arg;
      if (typeof arg === "string" || typeof arg === "number") {
        return new Date(arg);
      }
      return arg;
    }, z.date()),
    salePlatform: z
      .array(z.enum(["Local", "Cashea", "Marketplace", "MercadoLibre"]))
      .min(1, { message: "Debe seleccionar al menos una plataforma." }),
    notes: z
      .string()
      .max(500, { message: "La nota no puede exceder los 500 caracteres." })
      .optional(),

    // Trueque (Condicional)
    truequeProductId: z.string().optional(),
    truequeQuantity: z.coerce.number().optional(),
    truequeNote: z.string().optional(),

    // Abonos
    payments: z.array(PaymentSchema).optional(),
  })
  .superRefine((data, ctx) => {
    // Validaciones condicionales para Trueque
    if (data.paymentMethod === "Trueque") {
      if (!data.truequeProductId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["truequeProductId"],
          message: "Debe seleccionar el producto de trueque.",
        });
      }
      if (!data.truequeQuantity || data.truequeQuantity < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["truequeQuantity"],
          message: "La cantidad del trueque debe ser mayor a 0.",
        });
      }
    }
  });

export type SaleFormValues = z.infer<typeof SaleFormSchema>;
