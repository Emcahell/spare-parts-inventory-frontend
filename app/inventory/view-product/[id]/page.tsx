import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  Pencil,
  Tag,
  Factory,
  Users,
  DollarSign,
  Package,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { apiClient, endpoints } from "@/lib/api";
import {
  transformApiToProduct,
  ApiProduct,
} from "@/features/inventory/api/transformers";
import { TProduct } from "@/features/inventory/types";

interface ViewProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

const DetailItem = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) => (
  <div className="flex items-center space-x-3 p-3 bg-fondo rounded-lg border border-border-custom">
    <Icon className="w-5 h-5 mr-4 text-primary-blue shrink-0" />
    <div>
      <p className="text-xs font-medium text-subtitulos/80">{label}</p>
      <p className="text-sm font-semibold text-titulos">{value}</p>
    </div>
  </div>
);

export default async function ViewProductPage({
  params,
}: ViewProductPageProps) {
  const resolvedParams = await params;
  const productId = resolvedParams?.id ?? "";

  let product: TProduct | null = null;

  try {
    const data = await apiClient.get<ApiProduct>(
      endpoints.products.byId(productId)
    );
    product = transformApiToProduct(data, 0);
  } catch (error) {
    console.error("[ViewProductPage] Error fetching product:", error);
  }

  if (!product) {
    return (
      <div className="min-h-screen p-8 bg-fondo">
        <div className="max-w-4xl mx-auto bg-fondo-cards rounded-lg p-8 shadow-md border border-border-custom text-center">
          <h1 className="text-2xl font-bold text-red-500">
            Producto no encontrado
          </h1>
          <p className="text-subtitulos mt-2">
            No se pudo cargar el producto con ID: {productId}.
          </p>
          <Link
            href="/inventory"
            className="inline-flex items-center justify-center mt-4 px-4 py-2 bg-primary-blue text-white rounded-md hover:bg-primary-blue/90"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Volver al Inventario
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-fondo">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-start mb-6">
          <Link
            href="/inventory"
            className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
            title="Volver al Inventario"
          >
            <ChevronLeft className="w-6 h-6" /> Volver al inventario
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-titulos">
              Detalles del Producto
            </h1>
            <p className="text-subtitulos">
              {product.nombre} (SKU: {product.codigo})
            </p>
          </div>
        </div>

        <Card className="px-8 py-6 bg-fondo-cards border-border-custom shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 flex flex-col items-center">
              <div className="w-full max-w-sm h-64 rounded-xl overflow-hidden mb-4 border border-border-custom">
                <Image
                  src={
                    product.imageUrl && product.imageUrl.trim() !== ""
                      ? product.imageUrl
                      : "https://via.placeholder.com/400?text=Sin+Imagen"
                  }
                  alt={product.nombre}
                  width={400}
                  height={400}
                  className="object-cover w-full h-full"
                />
              </div>
              <p className="text-sm font-semibold text-titulos mt-2">
                {product.nombre}
              </p>
              <p className="text-xs text-subtitulos">
                Código: {product.codigo}
              </p>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-titulos">
                  Especificaciones Básicas
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <DetailItem
                    label="Categoría"
                    value={product.category.name}
                    icon={Tag}
                  />
                  <DetailItem
                    label="Marca"
                    value={product.brand.name}
                    icon={Factory}
                  />
                  <DetailItem
                    label="Proveedor"
                    value={product.supplier.name}
                    icon={Users}
                  />
                  <DetailItem
                    label="Stock Actual"
                    value={product.stock}
                    icon={Package}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-titulos">
                  Información de Precios
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <DetailItem
                    label="Precio Efectivo"
                    value={`$${product.cashPrice.toFixed(2)}`}
                    icon={DollarSign}
                  />
                  <DetailItem
                    label="Precio Transferencia"
                    value={`$${product.transferPrice.toFixed(2)}`}
                    icon={DollarSign}
                  />
                </div>
              </div>

              <div className="pt-2">
                <h3 className="text-lg font-semibold text-titulos mb-2">
                  Descripción del Producto
                </h3>
                <p className="text-sm text-subtitulos bg-fondo p-4 rounded-lg border border-border-custom">
                  {product.description}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-border-custom flex justify-end">
            <Link
              href={`/inventory/edit-product/${productId}`}
              className="inline-flex items-center px-4 py-2 bg-primary-blue text-white rounded-md hover:bg-primary-blue/90"
            >
              <Pencil className="w-4 h-4 mr-2" />
              Editar Producto
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
