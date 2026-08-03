import React, { useState, useMemo } from "react";
import * as z from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Trash2,
  Pencil,
  Factory,
  ChevronLeft,
} from "lucide-react";
import {
  mockOrders,
  mockProviders,
  mockProducts,
  TOrderItem,
  OrderStatus,
  TProvider,
} from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const providerSchema = z.object({
  type: z.enum(
    ["aliado_comercial", "persona_confianza", "proveedor", "cliente"],
    {
      message: "Debe seleccionar un tipo de aliado.",
    }
  ),
  name: z.string().min(3, "Nombre requerido (mínimo 3 caracteres)."),
  identification: z
    .string()
    .min(3, "Cédula/RIF requerido (mínimo 3 caracteres)."),
  address: z.string().min(5, "Dirección requerida (mínimo 5 caracteres)."),
  phone: z.string().min(7, "Teléfono requerido (mínimo 7 caracteres)."),
  email: z.string().email("Formato de email inválido."),
});

const orderFormSchema = z.object({
  providerId: z.string().min(1, "Debe seleccionar un proveedor."),
  orderDate: z.string().min(1, "La fecha de pedido es requerida."),
  status: z.enum(["Pendiente", "Enviado", "Completado", "Cancelado"]),
});

interface OrderFormProps {
  mode: "add" | "edit";
  orderId?: string | null;
  goBack: () => void;
}

interface ProductSelection {
  selectedProductId: string | null;
  quantity: number;
  error: string | null;
}

export default function OrderForm({ mode, orderId, goBack }: OrderFormProps) {
  const isEditMode = mode === "edit" && orderId;
  const initialOrder = isEditMode
    ? mockOrders.find((o) => o.id === orderId)
    : undefined;

  const [formData, setFormData] = useState({
    orderDate:
      initialOrder?.orderDate || new Date().toISOString().split("T")[0],
    providerId: initialOrder?.providerId || "",
    status: initialOrder?.status || ("Pendiente" as OrderStatus),
  });
  const [items, setItems] = useState<TOrderItem[]>(initialOrder?.items || []);
  const [formErrors, setFormErrors] = useState<z.ZodIssue[]>([]);

  const [productSelection, setProductSelection] = useState<ProductSelection>({
    selectedProductId: null,
    quantity: 1,
    error: null,
  });
  const [editItemModalOpen, setEditItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TOrderItem | null>(null);
  const [editingQuantity, setEditingQuantity] = useState(0);

  const [newProviderModalOpen, setNewProviderModalOpen] = useState(false);
  const [newProviderData, setNewProviderData] = useState<{
    type: "aliado_comercial" | "persona_confianza" | "proveedor" | "cliente";
    name: string;
    identification: string;
    address: string;
    phone: string;
    email: string;
  }>({
    type: "proveedor",
    name: "",
    identification: "",
    address: "",
    phone: "",
    email: "",
  });
  const [providerErrors, setProviderErrors] = useState<z.ZodIssue[]>([]);
  const [allProviders, setAllProviders] = useState(mockProviders);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantityOrdered, 0),
    [items]
  );
  const getError = (field: string) =>
    formErrors.find((e) => e.path[0] === field)?.message;

  const handleNewProviderChange = (
    field: keyof typeof newProviderData,
    value: string
  ) => {
    setNewProviderData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveNewProvider = (e: React.FormEvent) => {
    e.preventDefault();
    const result = providerSchema.safeParse(newProviderData);

    if (!result.success) {
      setProviderErrors(result.error.issues);
      return;
    }

    const newId = `prov${(allProviders.length + 1).toString()}`;
    const newProvider: TProvider = {
      id: newId,
      name: result.data.name,
      contactName: result.data.identification,
      email: result.data.email,
    };
    setAllProviders((prev) => [...prev, newProvider]);
    setFormData((prev) => ({ ...prev, providerId: newId }));
    setNewProviderModalOpen(false);
    setNewProviderData({
      type: "proveedor",
      name: "",
      identification: "",
      address: "",
      phone: "",
      email: "",
    });
    setProviderErrors([]);
  };

  const handleAddProduct = () => {
    const product = mockProducts.find(
      (p) => p.id === productSelection.selectedProductId
    );

    if (!product || productSelection.quantity <= 0) {
      setProductSelection((prev) => ({
        ...prev,
        error: "Seleccione un producto y cantidad válida.",
      }));
      return;
    }

    const existingItemIndex = items.findIndex(
      (i) => i.productId === product.id
    );

    if (existingItemIndex > -1) {
      const updatedItems = items.map((item, index) =>
        index === existingItemIndex
          ? {
              ...item,
              quantityOrdered: item.quantityOrdered + productSelection.quantity,
            }
          : item
      );
      setItems(updatedItems);
    } else {
      const newItem: TOrderItem = {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantityOrdered: productSelection.quantity,
        quantityReceived: 0,
      };
      setItems((prev) => [...prev, newItem]);
    }

    setProductSelection({ selectedProductId: null, quantity: 1, error: null });
  };

  const handleRemoveProduct = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleOpenEditModal = (item: TOrderItem) => {
    setEditingItem(item);
    setEditingQuantity(item.quantityOrdered);
    setEditItemModalOpen(true);
  };

  const handleSaveQuantity = () => {
    if (editingItem && editingQuantity >= 1) {
      setItems((prev) =>
        prev.map((item) =>
          item.productId === editingItem.productId
            ? { ...item, quantityOrdered: editingQuantity }
            : item
        )
      );
      setEditItemModalOpen(false);
      setEditingItem(null);
      setEditingQuantity(0);
    } else {
      alert("La cantidad debe ser mayor o igual a 1.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formResult = orderFormSchema.safeParse(formData);

    if (!formResult.success) {
      setFormErrors(formResult.error.issues);
      alert("Por favor, corrige los errores del formulario.");
      return;
    }

    if (items.length === 0) {
      alert("Debe añadir al menos un producto al pedido.");
      return;
    }

    console.log(`Guardando Pedido (${isEditMode ? "Editar" : "Añadir"})...`);
    console.log("Datos:", formData);
    console.log("Productos:", items);

    alert(
      `Pedido ${
        isEditMode ? "editado" : "creado"
      } exitosamente. Redirigiendo a la lista.`
    );
    goBack();
  };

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
          <h1 className="text-2xl font-bold text-titulos">
            {isEditMode
              ? `Editar Pedido #${initialOrder?.orderId}`
              : "Crear Nuevo Pedido"}
          </h1>
        </div>
        <CardDescription className="mb-8 text-subtitulos">
          Complete los detalles para {isEditMode ? "editar" : "crear"} un pedido
          a proveedor.
        </CardDescription>

        <form id="order-form" onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-titulos">
                  Detalles del Pedido
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-subtitulos mb-1">ID de Pedido</Label>
                  <Input
                    value={isEditMode ? initialOrder?.orderId : "AUTOGENERADO"}
                    disabled
                    className="bg-fondo"
                  />
                </div>
                <div>
                  <Label htmlFor="orderDate" className="text-subtitulos mb-1">
                    Fecha Pedido
                  </Label>
                  <Input
                    id="orderDate"
                    type="date"
                    value={formData.orderDate}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        orderDate: e.target.value,
                      }))
                    }
                    className={
                      getError("orderDate")
                        ? "border-red-500"
                        : "border-border-custom focus-visible:ring-primary-blue"
                    }
                  />
                  {getError("orderDate") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("orderDate")}
                    </p>
                  )}
                </div>
                {isEditMode && (
                  <div>
                    <Label htmlFor="status" className="text-subtitulos mb-1">
                      Estado
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: OrderStatus) =>
                        setFormData((prev) => ({ ...prev, status: value }))
                      }>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {orderFormSchema.shape.status.options.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-titulos">
                  Proveedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="providerId" className="text-subtitulos mb-1">
                    Seleccionar Proveedor
                  </Label>
                  <div className="flex space-x-2">
                    <Select
                      value={formData.providerId}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, providerId: value }))
                      }>
                      <SelectTrigger
                        id="providerId"
                        className={
                          getError("providerId") ? "border-red-500" : ""
                        }>
                        <SelectValue placeholder="Seleccionar un proveedor" />
                      </SelectTrigger>
                      <SelectContent>
                        {allProviders.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setNewProviderModalOpen(true)}
                      title="Añadir Nuevo Proveedor"
                      className="cursor-pointer">
                      <Plus className="h-5 w-5 text-primary-blue" />
                    </Button>
                  </div>
                  {getError("providerId") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("providerId")}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-titulos">Productos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                <div className="col-span-1 md:col-span-4">
                  <Label
                    htmlFor="productSearch"
                    className="text-subtitulos mb-1">
                    Buscar Producto
                  </Label>
                  <Select
                    value={productSelection.selectedProductId || ""}
                    onValueChange={(value) =>
                      setProductSelection((prev) => ({
                        ...prev,
                        selectedProductId: value,
                        error: null,
                      }))
                    }>
                    <SelectTrigger id="productSearch">
                      <SelectValue placeholder="Buscar producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockProducts.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-1">
                  <Label htmlFor="quantity" className="text-subtitulos mb-1">
                    Cantidad
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={productSelection.quantity}
                    onChange={(e) =>
                      setProductSelection((prev) => ({
                        ...prev,
                        quantity: parseInt(e.target.value) || 1,
                        error: null,
                      }))
                    }
                    className="border-border-custom focus-visible:ring-primary-blue"
                  />
                </div>
                <div className="col-span-1">
                  <Button
                    type="button"
                    onClick={handleAddProduct}
                    className="w-full bg-primary-blue hover:bg-primary-blue/80 cursor-pointer">
                    <Plus className="h-4 w-4" /> Añadir
                  </Button>
                </div>
              </div>
              {productSelection.error && (
                <p className="text-sm text-red-500 mt-1">
                  {productSelection.error}
                </p>
              )}

              <div className="border rounded-lg mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-subtitulos">
                        PRODUCTO
                      </TableHead>
                      <TableHead className="w-[150px] text-right text-subtitulos">
                        CANTIDAD
                      </TableHead>
                      <TableHead className="w-[100px] text-center text-subtitulos">
                        ACCIÓN
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length > 0 ? (
                      items.map((item) => (
                        <TableRow key={item.productId}>
                          <TableCell className="font-medium text-titulos">
                            {item.productName}{" "}
                            <span className="text-sm text-subtitulos">
                              ({item.sku})
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-titulos">
                            {item.quantityOrdered}
                          </TableCell>
                          <TableCell className="text-center space-x-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              type="button"
                              onClick={() => handleOpenEditModal(item)}
                              className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                              title="Editar Cantidad">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              type="button"
                              onClick={() =>
                                handleRemoveProduct(item.productId)
                              }
                              className="text-red-500 hover:text-red-600 hover:bg-red-100 cursor-pointer"
                              title="Eliminar Producto">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          className="h-12 text-center text-subtitulos">
                          No hay productos añadidos al pedido.
                        </TableCell>
                      </TableRow>
                    )}
                    {items.length > 0 && (
                      <TableRow className="bg-fondo font-bold">
                        <TableCell>Total de Items</TableCell>
                        <TableCell className="text-right">
                          {totalItems}
                        </TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Modal Añadir Nuevo Proveedor */}
        <Dialog
          open={newProviderModalOpen}
          onOpenChange={setNewProviderModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <Factory className="h-5 w-5 mr-4 text-primary-blue" /> Añadir
                Nuevo Aliado
              </DialogTitle>
              <DialogDescription className="text-subtitulos">
                Ingrese los datos del nuevo aliado para poder seleccionarlo en
                el pedido.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveNewProvider} className="space-y-4">
              <div>
                <Label htmlFor="providerType" className="text-subtitulos mb-1">
                  Tipo de Aliado
                </Label>
                <Select
                  value={newProviderData.type}
                  onValueChange={(value) =>
                    handleNewProviderChange("type", value)
                  }>
                  <SelectTrigger id="providerType">
                    <SelectValue placeholder="Seleccionar tipo de aliado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aliado_comercial">
                      Aliado Comercial
                    </SelectItem>
                    <SelectItem value="persona_confianza">
                      Persona de Confianza
                    </SelectItem>
                    <SelectItem value="proveedor">Proveedor</SelectItem>
                    <SelectItem value="cliente">Cliente</SelectItem>
                  </SelectContent>
                </Select>
                {providerErrors.find((e) => e.path[0] === "type") && (
                  <p className="text-sm text-red-500 mt-1">
                    {providerErrors.find((e) => e.path[0] === "type")?.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="providerName" className="text-subtitulos mb-1">
                  Nombre
                </Label>
                <Input
                  id="providerName"
                  value={newProviderData.name}
                  onChange={(e) =>
                    handleNewProviderChange("name", e.target.value)
                  }
                  className="border-border-custom focus-visible:ring-primary-blue"
                />
                {providerErrors.find((e) => e.path[0] === "name") && (
                  <p className="text-sm text-red-500 mt-1">
                    {providerErrors.find((e) => e.path[0] === "name")?.message}
                  </p>
                )}
              </div>
              <div>
                <Label
                  htmlFor="providerIdentification"
                  className="text-subtitulos mb-1">
                  Cédula/RIF
                </Label>
                <Input
                  id="providerIdentification"
                  value={newProviderData.identification}
                  onChange={(e) =>
                    handleNewProviderChange("identification", e.target.value)
                  }
                  className="border-border-custom focus-visible:ring-primary-blue"
                />
                {providerErrors.find((e) => e.path[0] === "identification") && (
                  <p className="text-sm text-red-500 mt-1">
                    {
                      providerErrors.find((e) => e.path[0] === "identification")
                        ?.message
                    }
                  </p>
                )}
              </div>
              <div>
                <Label
                  htmlFor="providerAddress"
                  className="text-subtitulos mb-1">
                  Dirección
                </Label>
                <Input
                  id="providerAddress"
                  value={newProviderData.address}
                  onChange={(e) =>
                    handleNewProviderChange("address", e.target.value)
                  }
                  className="border-border-custom focus-visible:ring-primary-blue"
                />
                {providerErrors.find((e) => e.path[0] === "address") && (
                  <p className="text-sm text-red-500 mt-1">
                    {
                      providerErrors.find((e) => e.path[0] === "address")
                        ?.message
                    }
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="providerPhone" className="text-subtitulos mb-1">
                  Teléfono
                </Label>
                <Input
                  id="providerPhone"
                  value={newProviderData.phone}
                  onChange={(e) =>
                    handleNewProviderChange("phone", e.target.value)
                  }
                  className="border-border-custom focus-visible:ring-primary-blue"
                />
                {providerErrors.find((e) => e.path[0] === "phone") && (
                  <p className="text-sm text-red-500 mt-1">
                    {providerErrors.find((e) => e.path[0] === "phone")?.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="providerEmail" className="text-subtitulos mb-1">
                  Correo
                </Label>
                <Input
                  id="providerEmail"
                  type="email"
                  value={newProviderData.email}
                  onChange={(e) =>
                    handleNewProviderChange("email", e.target.value)
                  }
                  className="border-border-custom focus-visible:ring-primary-blue"
                />
                {providerErrors.find((e) => e.path[0] === "email") && (
                  <p className="text-sm text-red-500 mt-1">
                    {providerErrors.find((e) => e.path[0] === "email")?.message}
                  </p>
                )}
              </div>
              <DialogFooter className="pt-4">
                <Button
                  variant="outline"
                  onClick={() => setNewProviderModalOpen(false)}
                  type="button"
                  className="text-subtitulos hover:text-titulos cursor-pointer">
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer">
                  Guardar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Modal Editar Cantidad de Producto */}
        <Dialog open={editItemModalOpen} onOpenChange={setEditItemModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-titulos">
                Editar Cantidad
              </DialogTitle>
              <DialogDescription className="text-subtitulos">
                Modifica la cantidad pedida para {editingItem?.productName}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label
                  htmlFor="edit-quantity"
                  className="text-right text-titulos">
                  Cantidad
                </Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  min="1"
                  value={editingQuantity}
                  onChange={(e) =>
                    setEditingQuantity(parseInt(e.target.value) || 0)
                  }
                  className="col-span-3 border-border-custom focus-visible:ring-primary-blue"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setEditItemModalOpen(false)}
                className="text-subtitulos hover:text-titulos cursor-pointer">
                Cancelar
              </Button>
              <Button
                onClick={handleSaveQuantity}
                disabled={editingQuantity < 1}
                className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer">
                Guardar Cambios
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="space-x-4 mt-6 w-full flex justify-end">
          <Button
            variant="outline"
            type="button"
            onClick={goBack}
            className="text-subtitulos hover:text-titulos cursor-pointer">
            Cancelar
          </Button>
          <Button
            type="submit"
            className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
            form="order-form">
            {isEditMode ? "Guardar Cambios" : "Crear Pedido"}
          </Button>
        </div>
      </div>
    </div>
  );
}
