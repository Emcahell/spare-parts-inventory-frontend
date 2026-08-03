"use client";

import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SaleFormSchema, SaleFormValues } from "@/schemas/sale-schema";
import {
  TSalesPlatform,
  TPayment,
  customerTypes,
  paymentMethods,
  TSales,
  TProductSaleItem,
} from "@/types";
import { useAllProducts } from "@/features/inventory/hooks";
import { TProduct } from "@/features/inventory/types";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  CalendarIcon,
  User,
  DollarSign,
  ListOrdered,
  Factory,
  Trash2,
  Plus,
  ChevronLeft,
  Calendar as CalendarIconLucide,
  ClipboardList,
  Package,
  Search,
  RefreshCw,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ManualProductModal } from "./ManualProductModal";
import { CreateClientModal } from "./CreateClientModal";
import { CreatePaymentModal } from "./CreatePaymentModal";

const initialProductsForTrueque = [
  { id: "t1", name: "Motor Básico" },
  { id: "t2", name: "Caja de Herramientas" },
];
const paymentTypes = ["Venta Total", "Abono"];

interface SaleFormProps {
  isEdit: boolean;
  initialData?: TSales;
}

export function SaleForm({ isEdit, initialData }: SaleFormProps) {
  const router = useRouter();
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualModalContext, setManualModalContext] = useState<
    "sale" | "trueque"
  >("trueque");
  const [productsForTrueque, setProductsForTrueque] = useState<
    typeof initialProductsForTrueque
  >(initialProductsForTrueque);
  const { data: inventoryProducts, isLoading: isLoadingInventory } =
    useAllProducts();
  const [productSearchTerm, setProductSearchTerm] = useState("");

  const currentInitialData: SaleFormValues = (() => {
    if (isEdit && initialData) {
      return {
        customerType: "Cliente Final",
        customerName: initialData.customerName || "",
        customerCedula: "",
        customerPhone: "",
        customerAddress: "",
        productsSold: [],
        paymentMethod: "Efectivo",
        referenceNumber: initialData.transactionId || "",
        saleStatus: initialData.status || "Pendiente",
        dueDate: initialData.date ? new Date(initialData.date) : new Date(),
        salePlatform: [initialData.platform],
        notes: "",
        truequeProductId: "",
        truequeQuantity: 0,
        truequeNote: "",
        payments: [],
      };
    }

    return {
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
  })();

  const form = useForm<SaleFormValues>({
    resolver: zodResolver(
      SaleFormSchema
    ) as unknown as Resolver<SaleFormValues>,
    defaultValues: currentInitialData,
  });

  const {
    fields: paymentFields,
    append: appendPayment,
    remove: removePayment,
  } = useFieldArray({
    control: form.control,
    name: "payments",
  });

  // Cargar productos guardados desde sessionStorage (cuando vuelve de añadir productos)
  useEffect(() => {
    const savedProducts = sessionStorage.getItem("saleProducts");
    if (savedProducts) {
      try {
        const products = JSON.parse(savedProducts);
        // Transformar al formato del formulario
        const formattedProducts = products.map((p: {
          productId: string;
          name: string;
          imageUrl: string;
          quantity: number;
          price: number;
          priceType: string;
          total: number;
        }) => ({
          productId: p.productId,
          name: p.name,
          imageUrl: p.imageUrl || "",
          quantity: p.quantity,
          price: p.price,
          priceType: p.priceType,
          total: p.total,
        }));
        form.setValue("productsSold", formattedProducts, { shouldValidate: true });
        // Limpiar sessionStorage después de cargar
        sessionStorage.removeItem("saleProducts");
      } catch (error) {
        console.error("Error al cargar productos guardados:", error);
      }
    }
  }, [form]);

  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });

  const productsSold = useWatch({
    control: form.control,
    name: "productsSold",
  });

  const payments = useWatch({
    control: form.control,
    name: "payments",
  });

  const inventorySearchResults = useMemo(() => {
    if (!inventoryProducts || productSearchTerm.trim().length < 2) return [];
    const term = productSearchTerm.toLowerCase();
    return inventoryProducts
      .filter(
        (product) =>
          product.nombre.toLowerCase().includes(term) ||
          product.codigo.toLowerCase().includes(term)
      )
      .slice(0, 8);
  }, [inventoryProducts, productSearchTerm]);

  const findInventoryProduct = (productId: string) =>
    inventoryProducts?.find((product) => product.id === productId);

  const updateProductsSold = (
    updater: (items: TProductSaleItem[]) => TProductSaleItem[]
  ) => {
    const currentProducts = form.getValues("productsSold") || [];
    const nextProducts = updater(currentProducts);
    form.setValue("productsSold", nextProducts, { shouldValidate: true });
  };

  const handleAddInventoryProduct = (product: TProduct) => {
    updateProductsSold((items) => {
      const existing = items.find((item) => item.productId === product.id);
      const unitPrice = product.cashPrice || 0;

      if (existing) {
        const newQuantity = existing.quantity + 1;
        return items.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: newQuantity,
                price: unitPrice,
                total: unitPrice * newQuantity,
              }
            : item
        );
      }

      return [
        ...items,
        {
          productId: product.id,
          name: product.nombre,
          imageUrl:
            product.imageUrl ||
            "https://placehold.co/80x80/0b5394/ffffff?text=INV",
          quantity: 1,
          price: unitPrice,
          priceType: "Cash",
          total: unitPrice,
        },
      ];
    });
    setProductSearchTerm("");
  };

  const handleQuantityChange = (productId: string, quantity: number) => {
    const safeQuantity = Math.max(1, Number.isFinite(quantity) ? quantity : 1);

    updateProductsSold((items) =>
      items.map((item) => {
        if (item.productId !== productId) return item;
        const inventoryProduct = findInventoryProduct(productId);
        const unitPrice =
          item.priceType === "Transfer"
            ? inventoryProduct?.transferPrice ?? item.price
            : inventoryProduct?.cashPrice ?? item.price;

        return {
          ...item,
          quantity: safeQuantity,
          price: unitPrice,
          total: unitPrice * safeQuantity,
        };
      })
    );
  };

  const handlePriceTypeChange = (
    productId: string,
    priceType: "Cash" | "Transfer"
  ) => {
    updateProductsSold((items) =>
      items.map((item) => {
        if (item.productId !== productId) return item;
        const inventoryProduct = findInventoryProduct(productId);
        const unitPrice =
          priceType === "Transfer"
            ? inventoryProduct?.transferPrice ?? item.price
            : inventoryProduct?.cashPrice ?? item.price;

        return {
          ...item,
          priceType,
          price: unitPrice,
          total: unitPrice * item.quantity,
        };
      })
    );
  };

  const handleRemoveProduct = (productId: string) => {
    updateProductsSold((items) =>
      items.filter((item) => item.productId !== productId)
    );
  };

  const handleAddPayment = () => {
    appendPayment({
      id: `temp-${Date.now()}`,
      amount: 0,
      date: new Date(),
      method: "Efectivo",
      paymentType: "Abono",
    } as TPayment);
  };

  const handleCreateNew = (type: "Client" | "Payment") => {
    if (type === "Client") {
      setIsClientModalOpen(true);
    } else {
      setIsPaymentModalOpen(true);
    }
  };

  const handleSaveNewClient = (name: string) => {
    console.log(
      `simulacion de nueo cliente Creado: ${name}. Ahora se actualizaría el select.`
    );
  };

  const handleSaveNewPayment = (name: string) => {
    console.log(
      `simulacion de nuevo pago Cread0: ${name}. Ahora se actualizaría el select.`
    );
  };

  const handleSaveManualProduct = (name: string, price: number) => {
    if (manualModalContext === "trueque") {
      const newProd = { id: `manual-${Date.now()}`, name };
      setProductsForTrueque((prev) => [...prev, newProd]);
      form.setValue("truequeProductId", newProd.id, { shouldValidate: true });
      // Simular guardado
      alert(`Producto de trueque "${name}" guardado correctamente.`);
      return;
    }

    const currentProducts = form.getValues("productsSold");
    const newProduct: TProductSaleItem = {
      productId: `manual-${Date.now()}`,
      name: name,
      imageUrl: "",
      quantity: 1,
      price: price,
      priceType: "Cash",
      total: price,
    };
    form.setValue("productsSold", [...currentProducts, newProduct], {
      shouldValidate: true,
    });
    alert(`Producto "${name}" añadido a la venta (simulado).`);
  };

  const saleSummary = useMemo(() => {
    const subtotal = (productsSold || []).reduce(
      (sum, item) => sum + (Number(item.total) || 0),
      0
    );
    const totalPayments = (payments || []).reduce((sum, payment) => {
      const amount = Number(payment?.amount ?? 0);
      return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0);
    const balanceDue = subtotal - totalPayments;

    return {
      subtotal,
      totalPayments,
      balanceDue,
    };
  }, [productsSold, payments]);

  const onSubmit = (data: SaleFormValues) => {
    console.log("GUARDANDO VENTA", data);

    const action = isEdit ? "editada" : "creada";
    alert(`Venta ${action} simuladamente redirigiendo a la lista.`);
    router.push("/sales");
  };

  const handleCancel = () => {
    router.push("/sales");
  };

  const handleAddProduct = () => {
    if (isEdit && initialData?.id) {
      router.push(`/sales/edit-sales/${initialData.id}/edit-add-products`);
    } else {
      router.push("/sales/add-products");
    }
  };

  const handleEditProducts = () => {
    if (isEdit && initialData?.id) {
      router.push(`/sales/edit-sales/${initialData.id}/edit-add-products`);
    } else {
      alert("No hay productos para editar.");
    }
  };

  const title = isEdit ? "Editar Venta" : "Añadir Nueva Venta";
  const description = isEdit
    ? `Modifica los detalles de la venta ${
        initialData?.transactionId || "N/A"
      }.`
    : "Rellena los detalles a continuación para registrar una nueva transacción de venta.";

  return (
    <div className="min-h-screen p-8 bg-fondo">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col items-start mb-2">
          <Link
            href="/sales"
            className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
            title="Volver a Ventas">
            <ChevronLeft className="w-6 h-6" /> Volver a Ventas
          </Link>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-titulos">{title}</h1>
            <p className="text-subtitulos">{description}</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-6">
                {/* INFORMACIÓN DEL CLIENTE */}
                <Card className="bg-fondo-cards border-border-custom shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl text-titulos flex items-center">
                      <User className="w-5 h-5 mr-4 text-primary-blue" />{" "}
                      Información del Cliente
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="customerType"
                      render={({ field }) => (
                        <FormItem className="w-full md:w-1/2">
                          <FormLabel className="text-titulos">
                            Tipo de Cliente
                          </FormLabel>
                          <div className="flex items-center space-x-2">
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="grow bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                  <SelectValue placeholder="Seleccionar Tipo" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-fondo-cards border-border-custom">
                                {customerTypes.map((type) => (
                                  <SelectItem
                                    key={type}
                                    value={type}
                                    className="text-subtitulos hover:bg-fondo">
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => handleCreateNew("Client")}
                              className="border-border-custom text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                              title="Crear Cliente">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Nombre del Cliente */}
                      <FormField
                        control={form.control}
                        name="customerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Nombre
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Nombre del cliente"
                                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Cédula */}
                      <FormField
                        control={form.control}
                        name="customerCedula"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Cédula
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Cédula del cliente"
                                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Teléfono */}
                      <FormField
                        control={form.control}
                        name="customerPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Teléfono
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Número del cliente"
                                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Dirección */}
                      <FormField
                        control={form.control}
                        name="customerAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Dirección
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Dirección del cliente"
                                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* INFORMACIÓN DE PRODUCTOS */}
                <Card className="bg-fondo-cards border-border-custom shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl text-titulos flex items-center">
                      <ListOrdered className="w-5 h-5 mr-4 text-primary-blue" />{" "}
                      Productos de la Venta
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-titulos">
                        Busca y agrega productos del inventario
                      </p>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-subtitulos" />
                        <Input
                          placeholder={
                            isLoadingInventory
                              ? "Cargando inventario..."
                              : "Buscar por nombre o código (mín. 2 caracteres)..."
                          }
                          value={productSearchTerm}
                          onChange={(e) => setProductSearchTerm(e.target.value)}
                          disabled={isLoadingInventory}
                          className="pl-10 bg-fondo text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                        />
                      </div>
                      {isLoadingInventory ? (
                        <div className="flex items-center gap-2 text-sm text-subtitulos">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Cargando productos del inventario...
                        </div>
                      ) : (
                        productSearchTerm.length >= 2 && (
                          <div className="border border-border-custom rounded-md overflow-hidden bg-fondo shadow-sm">
                            {inventorySearchResults.length > 0 ? (
                              inventorySearchResults.map((product) => (
                                <button
                                  type="button"
                                  key={product.id}
                                  className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-fondo-cards transition-colors cursor-pointer"
                                  onClick={() => handleAddInventoryProduct(product)}>
                                  <div className="flex items-center gap-3">
                                    {product.imageUrl && (
                                      <Image
                                        src={product.imageUrl}
                                        alt={product.nombre}
                                        width={40}
                                        height={40}
                                        className="rounded-md object-cover border border-border-custom"
                                      />
                                    )}
                                    <div>
                                      <p className="text-sm font-semibold text-titulos">
                                        {product.nombre}
                                      </p>
                                      <p className="text-xs text-subtitulos">
                                        SKU: {product.codigo} · Stock: {product.stock}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-bold text-primary-blue">
                                      ${product.cashPrice?.toFixed(2) || "0.00"}
                                    </p>
                                    <p className="text-xs text-subtitulos">
                                      Transfer: ${product.transferPrice?.toFixed(2) || "0.00"}
                                    </p>
                                  </div>
                                </button>
                              ))
                            ) : (
                              <div className="px-3 py-2 text-sm text-subtitulos">
                                No se encontraron productos para &quot;
                                {productSearchTerm}&quot;.
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>

                    {productsSold.length === 0 ? (
                      <div className="text-center p-6 border-2 border-dashed border-border-custom rounded-lg bg-fondo/50">
                        <p className="text-subtitulos font-semibold mb-2">
                          No hay productos añadidos a esta venta.
                        </p>
                        <p className="text-sm text-subtitulos/80">
                          Agrega productos para continuar.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {productsSold.map((item) => (
                          <Card
                            key={item.productId}
                            className="p-4 border-border-custom bg-fondo">
                            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                              <div className="flex items-center space-x-4">
                                <Image
                                  src={item.imageUrl}
                                  alt={item.name}
                                  width={50}
                                  height={50}
                                  className="rounded-md object-cover border border-border-custom"
                                />
                                <div>
                                  <p className="font-semibold text-titulos">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-subtitulos">
                                    ID: {item.productId}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-subtitulos">
                                    Cantidad
                                  </span>
                                  <Input
                                    type="number"
                                    min={1}
                                    value={item.quantity}
                                    onChange={(e) =>
                                      handleQuantityChange(
                                        item.productId,
                                        parseInt(e.target.value, 10)
                                      )
                                    }
                                    className="w-20 h-9 bg-fondo-cards text-subtitulos border-border-custom"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-subtitulos">
                                    Precio
                                  </span>
                                  <Select
                                    value={item.priceType}
                                    onValueChange={(value) =>
                                      handlePriceTypeChange(
                                        item.productId,
                                        value as "Cash" | "Transfer"
                                      )
                                    }>
                                    <FormControl>
                                      <SelectTrigger className="w-36 bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                        <SelectValue placeholder="Tipo de precio" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-fondo-cards border-border-custom">
                                      <SelectItem value="Cash">Cash</SelectItem>
                                      <SelectItem value="Transfer">
                                        Transferencia
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveProduct(item.productId)}
                                  className="text-red-600 hover:text-red-500 hover:bg-red-100 cursor-pointer">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            <div className="mt-3 md:mt-0 md:text-right">
                              <p className="font-bold text-lg text-green-600">
                                ${item.total.toFixed(2)}
                              </p>
                              <p className="text-xs text-subtitulos capitalize">
                                Precio {item.priceType}
                              </p>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <Button
                        onClick={handleAddProduct}
                        className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer">
                        Abrir vista completa de productos
                      </Button>
                      <Button
                        onClick={handleEditProducts}
                        className="bg-secondary text-white hover:bg-secondary/90 cursor-pointer">
                        Editar con vista completa
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* DETALLES DE VENTA */}
                <Card className="bg-fondo-cards border-border-custom shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl text-titulos flex items-center">
                      <ClipboardList className="w-5 h-5 mr-4 text-primary-blue" />{" "}
                      Detalles de Venta
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Método de Pago */}
                      <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Método de Pago
                            </FormLabel>
                            <div className="flex items-center space-x-2">
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="grow bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                    <SelectValue placeholder="Seleccionar Método" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-fondo-cards border-border-custom">
                                  {paymentMethods.map((method) => (
                                    <SelectItem
                                      key={method}
                                      value={method}
                                      className="text-subtitulos hover:bg-fondo">
                                      {method}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => handleCreateNew("Payment")}
                                className="border-border-custom text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                                title="Crear Metodo de Pago">
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Número de Referencia (Opcional) */}
                      <FormField
                        control={form.control}
                        name="referenceNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Número de Referencia
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. 12345"
                                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Estado de Venta */}
                      <FormField
                        control={form.control}
                        name="saleStatus"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-titulos">
                              Estado de Venta
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}>
                              <FormControl>
                                <SelectTrigger className="grow bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                  <SelectValue placeholder="Seleccionar Estado" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-fondo-cards border-border-custom">
                                {[
                                  "Completado",
                                  "Pendiente",
                                  "Enviado",
                                  "Cancelado",
                                ].map((status) => (
                                  <SelectItem
                                    key={status}
                                    value={status}
                                    className="text-subtitulos hover:bg-fondo">
                                    {status}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* Fecha de Vencimiento */}
                      <FormField
                        control={form.control}
                        name="dueDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-titulos">
                              Fecha de Vencimiento
                            </FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full justify-start text-left font-normal bg-fondo-cards border-border-custom",
                                      !field.value && "text-subtitulos"
                                    )}>
                                    <CalendarIconLucide className="mr-2 h-4 w-4 text-subtitulos" />
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span className="text-subtitulos">
                                        Seleccionar fecha
                                      </span>
                                    )}
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0 bg-fondo-cards border-border-custom"
                                align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date("1900-01-01")
                                  }
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="salePlatform"
                      render={({}) => (
                        <FormItem className="mt-4">
                          <FormLabel className="text-titulos">
                            Plataforma de Venta
                          </FormLabel>
                          <div className="flex flex-wrap gap-4 pt-2">
                            {(
                              [
                                "Local",
                                "Cashea",
                                "MercadoLibre",
                                "Marketplace",
                              ] as TSalesPlatform[]
                            ).map((platform) => (
                              <FormField
                                key={platform}
                                control={form.control}
                                name="salePlatform"
                                render={({ field: innerField }) => (
                                  <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={innerField.value?.includes(
                                          platform
                                        )}
                                        onCheckedChange={(checked) => {
                                          if (checked) {
                                            innerField.onChange([platform]);
                                          } else {
                                            innerField.onChange([]);
                                          }
                                        }}
                                        className="border-primary-blue data-[state=checked]:bg-primary-blue data-[state=checked]:text-white"
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal text-subtitulos">
                                      {platform}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Nota Opcional */}
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-titulos">
                            Notas (Opcional)
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="El cliente recogerá el viernes..."
                              className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* SECCIÓN CONDICIONAL DE TRUEQUE */}
                    {paymentMethod === "Trueque" && (
                      <Card className="mt-6 p-4 bg-fondo border-border-custom">
                        <CardTitle className="text-base text-titulos mb-3 flex items-center">
                          <Factory className="w-4 h-4 mr-4 text-primary-blue" />{" "}
                          Detalles de Trueque
                        </CardTitle>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="truequeProductId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-subtitulos">
                                  Producto Entregado del Inventario
                                </FormLabel>
                                <div className="flex items-center gap-4">
                                  <Select
                                    onValueChange={field.onChange}
                                    value={field.value}>
                                    <FormControl>
                                      <SelectTrigger className="bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                        <SelectValue placeholder="Seleccionar Producto" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-fondo-cards border-border-custom">
                                      {productsForTrueque.map((prod) => (
                                        <SelectItem
                                          key={prod.id}
                                          value={prod.id}
                                          className="text-subtitulos hover:bg-fondo">
                                          {prod.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <Button
                                    type="button"
                                    onClick={() => {
                                      setManualModalContext("trueque");
                                      setIsManualModalOpen(true);
                                    }}
                                    className="bg-primary-blue hover:bg-primary-blue/90 text-white text-sm py-2 px-4 cursor-pointer">
                                    Agregar Otro
                                  </Button>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {/* Cantidad */}
                          <FormField
                            control={form.control}
                            name="truequeQuantity"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-subtitulos">
                                  Cantidad
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    placeholder="1"
                                    className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(parseInt(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        {/* Notas de Recepción */}
                        <FormField
                          control={form.control}
                          name="truequeNote"
                          render={({ field }) => (
                            <FormItem className="mt-4">
                              <FormLabel className="text-subtitulos">
                                Notas de Recepción
                              </FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Recibido en buen estado"
                                  className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </Card>
                    )}
                  </CardContent>
                </Card>

                {/* ABONOS (PAYMENTS) */}
                <Card className="bg-fondo-cards border-border-custom shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl text-titulos flex items-center">
                      <DollarSign className="w-5 h-5 mr-4 text-primary-blue" />{" "}
                      Abonos (Payments)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {paymentFields.map((field, index) => (
                        <div
                          key={field.id}
                          className="flex flex-wrap gap-2 items-end p-4 border border-border-custom rounded-lg bg-fondo">
                          <FormField
                            control={form.control}
                            name={`payments.${index}.amount`}
                            render={({ field: amountField }) => (
                              <FormItem className="flex-1 min-w-[100px]">
                                <FormLabel className="text-subtitulos">
                                  Monto
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                                    {...amountField}
                                    onChange={(e) => {
                                      const v = (e.target as HTMLInputElement)
                                        .value;
                                      amountField.onChange(
                                        v === "" ? "" : Number(v)
                                      );
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {/* Fecha */}
                          <FormField
                            control={form.control}
                            name={`payments.${index}.date`}
                            render={({ field: dateField }) => (
                              <FormItem className="flex-1 min-w-[120px]">
                                <FormLabel className="text-subtitulos">
                                  Fecha
                                </FormLabel>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={"outline"}
                                        className={cn(
                                          "w-full justify-start text-left font-normal bg-fondo-cards border-border-custom",
                                          !dateField.value && "text-subtitulos"
                                        )}>
                                        <CalendarIcon className="mr-2 h-4 w-4 text-subtitulos" />
                                        {dateField.value ? (
                                          format(dateField.value, "dd/MM/yyyy")
                                        ) : (
                                          <span className="text-subtitulos">
                                            Seleccionar
                                          </span>
                                        )}
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent
                                    className="w-auto p-0 bg-fondo-cards border-border-custom"
                                    align="start">
                                    <Calendar
                                      mode="single"
                                      selected={dateField.value}
                                      onSelect={dateField.onChange}
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {/* Método de Pago */}
                          <FormField
                            control={form.control}
                            name={`payments.${index}.method`}
                            render={({ field: methodField }) => (
                              <FormItem className="flex-1 min-w-[120px]">
                                <FormLabel className="text-subtitulos">
                                  Método de Pago
                                </FormLabel>
                                <Select
                                  onValueChange={methodField.onChange}
                                  value={methodField.value}>
                                  <FormControl>
                                    <SelectTrigger className="bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                      <SelectValue placeholder="Método" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent className="bg-fondo-cards border-border-custom">
                                    {paymentMethods.map((method) => (
                                      <SelectItem key={method} value={method}>
                                        {method}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {/* Tipo de Pago */}
                          <FormField
                            control={form.control}
                            name={`payments.${index}.paymentType`}
                            render={({ field: typeField }) => (
                              <FormItem className="flex-1 min-w-[100px]">
                                <FormLabel className="text-subtitulos">
                                  Tipo de Pago
                                </FormLabel>
                                <Select
                                  onValueChange={typeField.onChange}
                                  value={typeField.value}>
                                  <FormControl>
                                    <SelectTrigger className="bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                                      <SelectValue placeholder="Tipo" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent className="bg-fondo-cards border-border-custom">
                                    {paymentTypes.map((type) => (
                                      <SelectItem key={type} value={type}>
                                        {type}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removePayment(index)}
                            className="text-red-600 hover:text-red-500 hover:bg-red-100 self-end mb-0.5 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-start pt-2">
                      <Button
                        type="button"
                        onClick={handleAddPayment}
                        className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer">
                        <Plus className="w-4 h-4" />
                        Añadir otro Abono
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card className="bg-fondo-cards border-border-custom shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl text-titulos flex items-center">
                      <Package className="w-5 h-5 mr-4 text-primary-blue" />{" "}
                      Resumen de Venta
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {productsSold.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between text-sm text-subtitulos">
                          <span>
                            {item.name} (x{item.quantity})
                          </span>
                          <span>${item.total.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-border-custom space-y-2">
                      <div className="flex justify-between text-subtitulos font-semibold">
                        <span>Subtotal</span>
                        <span>${saleSummary.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-subtitulos font-semibold">
                        <span>Abonado</span>
                        <span className="text-red-500">
                          ${saleSummary.totalPayments.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t-2 border-border-custom flex justify-between font-bold text-lg">
                      <span className="text-titulos">BALANCE PENDIENTE</span>
                      <span
                        className={cn(
                          "text-xl",
                          saleSummary.balanceDue > 0
                            ? "text-orange-500"
                            : "text-green-600"
                        )}>
                        ${saleSummary.balanceDue.toFixed(2)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 max-w-7xl mx-auto">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer">
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer">
                {isEdit ? "Guardar Cambios" : "Guardar Venta"}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <CreateClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSave={handleSaveNewClient}
      />

      <CreatePaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSave={handleSaveNewPayment}
      />

      <ManualProductModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSave={handleSaveManualProduct}
      />
    </div>
  );
}
