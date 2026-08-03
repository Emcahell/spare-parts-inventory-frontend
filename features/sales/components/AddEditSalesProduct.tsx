"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Search, Trash2, ChevronLeft, AlertCircle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAllProducts } from "@/features/inventory/hooks";
import { TProduct } from "@/features/inventory/types";

export interface TProductSaleItem {
  productId: string;
  name: string;
  sku: string;
  imageUrl: string;
  quantity: number;
  price: number;
  priceTransfer: number;
  priceType: "Cash" | "Transfer";
  total: number;
}

const PRICE_TYPE_CASH = "Cash";
const PRICE_TYPE_TRANSFER = "Transfer";

export default function AddEditSaleProductsPage({
  isEdit,
  saleId,
}: {
  isEdit: boolean;
  saleId?: string | null;
}) {
  const router = useRouter();

  // Obtener productos del backend
  const {
    data: products,
    isLoading,
    isError,
    error,
    refetch,
  } = useAllProducts();

  // Debug: Log del estado de productos
  console.log("[AddEditSalesProduct] Estado:", { 
    isLoading, 
    isError, 
    productsCount: products?.length ?? 0,
    error: error?.message 
  });

  const [selectedProducts, setSelectedProducts] = useState<TProductSaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Buscar productos en los datos del backend
  const searchResults = useMemo(() => {
    if (!products || searchTerm.length < 2) return [];

    const lowerCaseSearch = searchTerm.toLowerCase();
    return products
      .filter(
        (p) =>
          p.nombre.toLowerCase().includes(lowerCaseSearch) ||
          p.codigo.toLowerCase().includes(lowerCaseSearch)
      )
      .slice(0, 5);
  }, [searchTerm, products]);

  // Verificar si se ha modificado algo
  const isModified = selectedProducts.length > 0;

  const getUnitPrice = (item: TProductSaleItem): number => {
    return item.priceType === PRICE_TYPE_CASH ? item.price : item.priceTransfer;
  };

  // Transformar producto del inventario a producto de venta
  const transformProductToSaleItem = (product: TProduct): TProductSaleItem => {
    const unitPrice = product.cashPrice || 0;
    return {
      productId: product.id,
      name: product.nombre,
      sku: product.codigo,
      imageUrl: product.imageUrl || "https://placehold.co/50x50/gray/white?text=N/A",
      quantity: 1,
      price: product.cashPrice || 0,
      priceTransfer: product.transferPrice || 0,
      priceType: PRICE_TYPE_CASH,
      total: unitPrice,
    };
  };

  const handleProductSelect = (product: TProduct) => {
    setSearchTerm("");

    const existingItem = selectedProducts.find(
      (item) => item.productId === product.id
    );

    if (existingItem) {
      handleUpdateProduct(product.id, { quantity: existingItem.quantity + 1 });
    } else {
      const newItem = transformProductToSaleItem(product);
      setSelectedProducts((prev) => [...prev, newItem]);
    }
  };

  const handleUpdateProduct = (
    productId: string,
    updates: { quantity?: number; priceType?: "Cash" | "Transfer" }
  ) => {
    setSelectedProducts((prevProducts) => {
      return prevProducts.map((item) => {
        if (item.productId === productId) {
          const updatedItem = { ...item, ...updates };

          const unitPrice =
            updatedItem.priceType === PRICE_TYPE_CASH
              ? updatedItem.price
              : updatedItem.priceTransfer;

          updatedItem.total = unitPrice * updatedItem.quantity;
          return updatedItem;
        }
        return item;
      });
    });
  };

  const handleRemoveProduct = (productId: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.filter((item) => item.productId !== productId)
    );
  };

  const totalAmount = useMemo(() => {
    return selectedProducts.reduce((sum, item) => sum + item.total, 0);
  }, [selectedProducts]);

  const handleConfirmProducts = () => {
    if (!isModified || selectedProducts.length === 0) return;

    // Guardar productos en sessionStorage para pasarlos al formulario de venta
    sessionStorage.setItem("saleProducts", JSON.stringify(selectedProducts));

    console.log("Productos confirmados para la venta:", selectedProducts);

    if (isEdit && saleId) {
      router.push(`/sales/edit-sales/${saleId}`);
    } else {
      router.push("/sales/add-new");
    }
  };

  const handleCancel = () => {
    if (isEdit && saleId) {
      router.push(`/sales/edit-sales/${saleId}`);
    } else {
      router.push("/sales/add-new");
    }
  };

  // Estado de error
  if (isError) {
    return (
      <div className="min-h-screen bg-fondo p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-semibold text-titulos mb-2">
              Error al cargar productos
            </h3>
            <p className="text-subtitulos mb-4">
              {error instanceof Error ? error.message : "Error desconocido"}
            </p>
            <Button onClick={() => refetch()} className="bg-primary-blue">
              <RefreshCw className="w-4 h-4 mr-2" />
              Reintentar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div>
          <Link
            href="/sales/add-new"
            className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
            title="Volver a Ventas"
          >
            <ChevronLeft className="w-6 h-6" /> Volver a Ventas
          </Link>
          <h1 className="text-3xl font-bold text-titulos mb-1">
            Añadir productos de Venta
          </h1>
          <p className="text-subtitulos mb-4">
            Busca y selecciona los productos del inventario para incluirlos en
            esta transacción.
          </p>
          
          {/* Indicador de estado de productos */}
          <div className="mb-4 flex items-center gap-2 text-sm">
            {isLoading ? (
              <span className="text-subtitulos flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Cargando productos del inventario...
              </span>
            ) : products && products.length > 0 ? (
              <span className="text-green-600">
                ✓ {products.length} productos disponibles en inventario
              </span>
            ) : (
              <span className="text-orange-500">
                ⚠ No hay productos en el inventario
              </span>
            )}
          </div>
        </div>

        <div className="relative mb-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-subtitulos" />
            <Input
              placeholder={isLoading ? "Cargando productos..." : "Buscar producto por código o nombre (mínimo 2 caracteres)..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
              className="w-full p-6 pl-10 h-11 text-base bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
            />
          </div>

          {/* Estado de carga global */}
          {isLoading && (
            <Card className="absolute z-10 w-full mt-1 shadow-md border-border-custom bg-fondo-cards">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 animate-spin text-primary-blue" />
                  <span className="text-subtitulos">Cargando productos del inventario...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Resultados de búsqueda */}
          {!isLoading && searchTerm.length > 1 && searchResults.length > 0 && (
            <Card className="absolute z-10 w-full mt-1 shadow-md border-border-custom bg-fondo-cards">
              <CardContent className="p-0">
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    className="p-3 border-b border-border-custom last:border-b-0 hover:bg-fondo cursor-pointer flex justify-between items-center transition"
                    onClick={() => handleProductSelect(product)}
                  >
                    <div className="flex items-center gap-3">
                      {product.imageUrl && (
                        <Image
                          src={product.imageUrl}
                          alt={product.nombre}
                          width={40}
                          height={40}
                          className="rounded-md object-cover"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-sm text-titulos">
                          {product.nombre}
                        </p>
                        <p className="text-xs text-subtitulos">
                          SKU: {product.codigo} | Stock: {product.stock}
                          {product.stock <= 0 && (
                            <span className="text-red-500 ml-2">(Sin stock)</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-primary-blue">
                        ${product.cashPrice?.toFixed(2) || "0.00"}
                      </p>
                      <p className="text-xs text-subtitulos">
                        Transfer: ${product.transferPrice?.toFixed(2) || "0.00"}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Sin resultados */}
          {!isLoading && searchTerm.length > 1 && searchResults.length === 0 && (
            <Card className="absolute z-10 w-full mt-1 shadow-md bg-fondo-cards border-border-custom">
              <CardContent className="p-3 text-center text-sm text-subtitulos">
                No se encontraron productos con &quot;{searchTerm}&quot;.
              </CardContent>
            </Card>
          )}
        </div>

        {/* Tabla de productos seleccionados */}
        <Card className="mt-8 bg-fondo-cards border-border-custom">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">
              Resumen de Productos Seleccionados
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {selectedProducts.length === 0 ? (
              <p className="text-center py-8 text-subtitulos italic text-sm">
                No hay productos seleccionados. Usa la barra de búsqueda para añadir.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-fondo/50 border-border-custom">
                    <TableHead className="px-4 text-subtitulos">Foto</TableHead>
                    <TableHead className="text-subtitulos">Nombre</TableHead>
                    <TableHead className="px-4 text-subtitulos text-center">
                      Cantidad
                    </TableHead>
                    <TableHead className="px-4 text-subtitulos">
                      Precio Aplicado
                    </TableHead>
                    <TableHead className="px-4 text-subtitulos text-center">
                      Total
                    </TableHead>
                    <TableHead className="px-4 text-subtitulos text-center">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducts.map((item) => (
                    <TableRow
                      key={item.productId}
                      className="hover:bg-fondo border-border-custom"
                    >
                      <TableCell>
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={60}
                          height={60}
                          className="w-12 h-12 object-cover rounded-md shadow-sm"
                        />
                      </TableCell>
                      <TableCell className="font-medium text-titulos">
                        {item.name}
                        <p className="text-xs text-subtitulos">
                          SKU: {item.sku}
                        </p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateProduct(item.productId, {
                              quantity: Math.max(
                                1,
                                parseInt(e.target.value) || 1
                              ),
                            })
                          }
                          className="w-16 p-1 h-8 text-center bg-fondo-cards border-border-custom"
                        />
                      </TableCell>
                      <TableCell>
                        <RadioGroup
                          defaultValue={item.priceType}
                          onValueChange={(value: "Cash" | "Transfer") =>
                            handleUpdateProduct(item.productId, {
                              priceType: value,
                            })
                          }
                          className="flex flex-col space-y-1"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value={PRICE_TYPE_CASH}
                              id={`cash-${item.productId}`}
                              className="border-primary-blue"
                            />
                            <Label
                              htmlFor={`cash-${item.productId}`}
                              className="text-sm cursor-pointer text-subtitulos"
                            >
                              Cash (${item.price.toFixed(2)})
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value={PRICE_TYPE_TRANSFER}
                              id={`transfer-${item.productId}`}
                              className="border-primary-blue"
                            />
                            <Label
                              htmlFor={`transfer-${item.productId}`}
                              className="text-sm cursor-pointer text-subtitulos"
                            >
                              Transfer (${item.priceTransfer.toFixed(2)})
                            </Label>
                          </div>
                        </RadioGroup>
                      </TableCell>
                      <TableCell className="text-center font-semibold text-green-600">
                        ${item.total.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveProduct(item.productId)}
                          className="text-red-500 hover:text-red-500 hover:bg-red-100 cursor-pointer"
                          title="Eliminar producto"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Resumen de la venta */}
        <Card className="mt-8 bg-fondo-cards border-border-custom">
          <CardHeader>
            <CardTitle className="text-xl text-titulos">Resumen de Venta</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedProducts.length > 0 ? (
              <>
                <div className="space-y-2 mb-6">
                  {selectedProducts.map((item) => (
                    <div
                      key={item.productId}
                      className="flex justify-between text-sm text-subtitulos"
                    >
                      <span>
                        {item.name} ({item.quantity} x $
                        {getUnitPrice(item).toFixed(2)})
                      </span>
                      <span className="font-semibold">
                        ${item.total.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator className="my-4 bg-border-custom" />

                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-titulos">Total</span>
                  <span className="text-3xl font-extrabold text-green-600">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-center text-subtitulos py-4">
                Añade productos para ver el resumen
              </p>
            )}
          </CardContent>
        </Card>

        {/* Botones de acción */}
        <div className="flex justify-end space-x-4 mt-8">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="cursor-pointer border-border-custom text-subtitulos hover:bg-fondo"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmProducts}
            disabled={!isModified || selectedProducts.length === 0}
            className="bg-primary-blue hover:bg-primary-blue/90 text-white cursor-pointer"
          >
            Confirmar Productos ({selectedProducts.length})
          </Button>
        </div>
      </div>
    </div>
  );
}
