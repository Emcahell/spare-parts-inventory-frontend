"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { TProduct } from "../types";
import { CreateCategoryModal } from "./CreateCategoryModal";
import { CreateBrandModal } from "./CreateBrandModal";
import { CreateSupplierModal } from "./CreateSupplierModal";
import { useCreateProduct, useUpdateProduct } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { useBrands } from "../hooks/useBrands";
import { useSuppliers } from "../hooks/useSuppliers";
import { SelectWithCreate } from "./SelectWithCreate";
import { PriceInput } from "./PriceInput";
import { ImageUpload } from "./ImageUpload";

const productFormSchema = z.object({
  productName: z.string().min(1, { message: "El nombre es obligatorio." }),
  productCode: z
    .string()
    .min(1, { message: "El código (SKU) es obligatorio." }),
  description: z.string().min(1, { message: "La descripción es obligatoria." }),
  category: z.string().min(1, { message: "Debe seleccionar una categoría." }),
  marca: z.string().min(1, { message: "Debe seleccionar una marca." }),
  supplier: z.string().min(1, { message: "Debe seleccionar un proveedor." }),
  quantity: z.coerce.number().int().min(0, { message: "Mínimo 0." }),
  cashPrice: z.coerce.number().min(0.01, { message: "Mínimo $0.01." }),
  transferPrice: z.coerce.number().min(0.01, { message: "Mínimo $0.01." }),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  isEdit: boolean;
  initialData?: TProduct;
}

// Constantes para clases CSS repetitivas
const INPUT_CLASSES =
  "bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue";
const BUTTON_OUTLINE_CLASSES =
  "border-border-custom text-subtitulos hover:bg-fondo cursor-pointer";
const BUTTON_PRIMARY_CLASSES =
  "bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer";

export function ProductForm({ isEdit, initialData }: ProductFormProps) {
  const router = useRouter();
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  // Obtener datos del backend
  const { data: categories, isLoading: isLoadingCategories } = useCategories();
  const { data: brands, isLoading: isLoadingBrands } = useBrands();
  const { data: suppliers, isLoading: isLoadingSuppliers } = useSuppliers();

  // Manejo de modales con configuración
  const [modals, setModals] = useState({
    category: false,
    brand: false,
    supplier: false,
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialData?.imageUrl ?? null
  );
  const [imageFile, setImageFile] = useState<File | null>(null);

  const openModal = (type: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [type]: true }));
  };

  const closeModal = (type: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [type]: false }));
  };

  // Buscar categoría por ID o por nombre (fallback)
  const findCategoryId = (cat: { id: string; name: string }) => {
    if (cat.id && categories?.find((c) => c.id === cat.id)) {
      return cat.id;
    }
    // Fallback: buscar por nombre
    const found = categories?.find((c) => c.name === cat.name);
    return found?.id || "";
  };

  // Valores por defecto (para edición)
  const defaultValues: Partial<ProductFormValues> =
    isEdit && initialData
      ? {
          productName: initialData.nombre,
          productCode: initialData.codigo,
          description: initialData.description,
          category: findCategoryId(initialData.category),
          marca: initialData.brand.id,
          supplier: initialData.supplier.id,
          quantity: initialData.stock,
          cashPrice: initialData.cashPrice,
          transferPrice: initialData.transferPrice,
        }
      : {
          productName: "",
          productCode: "",
          description: "",
          category: "",
          marca: "",
          supplier: "",
          quantity: 0,
          cashPrice: 0.0,
          transferPrice: 0.0,
        };

  //  Inicialización del formulario
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(
      productFormSchema
    ) as unknown as Resolver<ProductFormValues>,
    defaultValues: defaultValues as ProductFormValues,
  });

  const { handleSubmit, control, formState, setValue, reset } = form;

  // Actualizar valores del formulario cuando los datos estén disponibles (para edición)
  useEffect(() => {
    if (isEdit && initialData && categories && brands && suppliers) {
      // Buscar categoría por ID o por nombre
      let categoryId = initialData.category.id;
      if (!categoryId || !categories.find((c) => c.id === categoryId)) {
        const found = categories.find(
          (c) => c.name === initialData.category.name
        );
        categoryId = found?.id || "";
      }

      console.log(
        "[ProductForm] useEffect - Actualizando valores del formulario"
      );
      console.log(
        "[ProductForm] categoryId:",
        categoryId,
        "brandId:",
        initialData.brand.id,
        "supplierId:",
        initialData.supplier.id
      );

      reset({
        productName: initialData.nombre,
        productCode: initialData.codigo,
        description: initialData.description,
        category: categoryId,
        marca: initialData.brand.id,
        supplier: initialData.supplier.id,
        quantity: initialData.stock,
        cashPrice: initialData.cashPrice,
        transferPrice: initialData.transferPrice,
      });
    }
  }, [isEdit, initialData, categories, brands, suppliers, reset]);

  // Manejador de envío
  const onSubmit = async (values: ProductFormValues) => {
    try {
      // Subir imagen si hay una nueva
      let uploadedImageUrl: string | undefined;
      if (imageFile) {
        try {
          const formData = new FormData();
          formData.append("image", imageFile);

          const uploadResponse = await fetch("/api/products/upload-image", {
            method: "POST",
            body: formData,
          });

          if (uploadResponse.ok) {
            const uploadData = await uploadResponse.json();
            uploadedImageUrl =
              uploadData.url || uploadData.image_url || uploadData.imagen;
          } else {
            console.warn(
              "[ProductForm] Error al subir imagen, continuando sin imagen"
            );
          }
        } catch (uploadError) {
          console.warn("[ProductForm] Error al subir imagen:", uploadError);
          // Continuar sin imagen si falla la subida
        }
      }

      // Obtener los nombres de categoría, marca y proveedor desde los datos del backend
      const category = categories?.find((cat) => cat.id === values.category);
      const brand = brands?.find((b) => b.id === values.marca);
      const supplier = suppliers?.find((s) => s.id === values.supplier);

      // Determinar el estado del stock basado en la cantidad
      const stockStatus: TProduct["stockStatus"] =
        values.quantity === 0
          ? "Out of Stock"
          : values.quantity < 10
          ? "Low Stock"
          : "In Stock";

      // Preparar los datos del producto en el formato TProduct
      const productData: Partial<TProduct> = {
        codigo: values.productCode,
        nombre: values.productName,
        description: values.description,
        stock: values.quantity,
        cashPrice: values.cashPrice,
        transferPrice: values.transferPrice,
        stockStatus,
        category: category
          ? { id: category.id, name: category.name }
          : { id: "", name: "" },
        brand: brand
          ? { id: brand.id, name: brand.name }
          : { id: "", name: "" },
        supplier: supplier
          ? { id: supplier.id, name: supplier.name }
          : { id: "", name: "" },
        imageUrl:
          uploadedImageUrl ||
          (previewUrl?.startsWith("blob:") ? undefined : previewUrl) ||
          undefined,
      };

      if (isEdit && initialData) {
        // Actualizar producto existente
        await updateProductMutation.mutateAsync({
          id: initialData.id,
          data: productData,
        });
      } else {
        // Crear nuevo producto
        await createProductMutation.mutateAsync(productData);
      }

      // Redirigir después de éxito
      router.push("/inventory");
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      alert(
        `Error al ${isEdit ? "actualizar" : "crear"} el producto: ${
          error instanceof Error ? error.message : "Error desconocido"
        }`
      );
    }
  };

  const handleSaveNew = async (
    type: keyof typeof modals,
    name: string
  ): Promise<void> => {
    try {
      let newItem;
      if (type === "category") {
        newItem = categories?.find((cat) => cat.name === name);
        setValue("category", newItem?.id ?? "");
      } else if (type === "brand") {
        newItem = brands?.find((b) => b.name === name);
        setValue("marca", newItem?.id ?? "");
      } else if (type === "supplier") {
        newItem = suppliers?.find((s) => s.name === name);
        setValue("supplier", newItem?.id ?? "");
      }
    } catch (error) {
      console.error(`Error al crear ${type}:`, error);
      alert(
        `Error al crear ${type}: ${
          error instanceof Error ? error.message : "Error desconocido"
        }`
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8">
      <div className="flex flex-col items-start mb-2">
        <Link
          href="/inventory"
          className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
          title="Volver al Inventario"
        >
          <ChevronLeft className="w-6 h-6" /> Volver al inventario
        </Link>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-titulos">
            {isEdit ? "Editar Producto" : "Añadir Nuevo Producto"}
          </h1>
          <p className="text-subtitulos">
            {isEdit
              ? "Actualiza los detalles del producto."
              : "Rellena los detalles para añadir un nuevo producto al inventario."}
          </p>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 max-w-4xl mx-auto bg-fondo-cards rounded-lg p-8 shadow-md border border-border-custom"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={control}
              name="productName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-titulos">
                    Nombre del Producto
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Pistón de Motor"
                      className={INPUT_CLASSES}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="productCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-titulos">
                    Código del Producto
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. PN-M-045"
                      className={INPUT_CLASSES}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-titulos">Descripción</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Introduce una descripción breve del producto..."
                    className={`${INPUT_CLASSES} min-h-[100px]`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <ImageUpload
            initialImageUrl={previewUrl}
            isEdit={isEdit}
            onImageChange={(file) => {
              if (file) {
                const url = URL.createObjectURL(file);
                setPreviewUrl(url);
                setImageFile(file);
              }
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SelectWithCreate
              control={control}
              name="category"
              label="Categoría"
              placeholder={
                isLoadingCategories
                  ? "Cargando categorías..."
                  : "Seleccionar Categoría"
              }
              options={categories || []}
              onCreateClick={() => openModal("category")}
              createButtonTitle="Crear Categoría"
            />

            <SelectWithCreate
              control={control}
              name="marca"
              label="Marca"
              placeholder={
                isLoadingBrands ? "Cargando marcas..." : "Seleccionar Marca"
              }
              options={brands || []}
              onCreateClick={() => openModal("brand")}
              createButtonTitle="Crear Marca"
            />
          </div>

          <SelectWithCreate
            control={control}
            name="supplier"
            label="Proveedor"
            placeholder={
              isLoadingSuppliers
                ? "Cargando proveedores..."
                : "Seleccionar Proveedor"
            }
            options={suppliers || []}
            onCreateClick={() => openModal("supplier")}
            createButtonTitle="Crear Proveedor"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-titulos">Cantidad</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      className={INPUT_CLASSES}
                      {...field}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <PriceInput control={control} name="cashPrice" label="Precio BCV" />

            <PriceInput
              control={control}
              name="transferPrice"
              label="Precio USDT"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/inventory")}
              className={BUTTON_OUTLINE_CLASSES}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className={BUTTON_PRIMARY_CLASSES}
              disabled={
                formState.isSubmitting ||
                createProductMutation.isPending ||
                updateProductMutation.isPending
              }
            >
              {formState.isSubmitting ||
              createProductMutation.isPending ||
              updateProductMutation.isPending
                ? "Guardando..."
                : isEdit
                ? "Guardar Cambios"
                : "Guardar Producto"}
            </Button>
          </div>
        </form>
      </Form>

      <CreateCategoryModal
        isOpen={modals.category}
        onClose={() => closeModal("category")}
        onSave={(name) => handleSaveNew("category", name)}
      />
      <CreateBrandModal
        isOpen={modals.brand}
        onClose={() => closeModal("brand")}
        onSave={(name) => handleSaveNew("brand", name)}
      />
      <CreateSupplierModal
        isOpen={modals.supplier}
        onClose={() => closeModal("supplier")}
        onSave={(name) => handleSaveNew("supplier", name)}
      />
    </div>
  );
}
