import Link from "next/link";
import { ProductForm } from "@/features/inventory/components";
import { apiClient, endpoints } from "@/lib/api";
import {
  transformApiToProduct,
  ApiProduct,
} from "@/features/inventory/api/transformers";
import { ModalProvider } from "@/contexts/ModalContext";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const resolvedParams = await params;
  const id = resolvedParams?.id ?? "";

  if (!id) {
    return (
      <div className="min-h-screen p-8 bg-fondo flex flex-col items-center justify-center">
        <div className="bg-white rounded-md shadow p-8 max-w-lg w-full text-center">
          <h2 className="text-xl font-bold text-titulos mb-4">
            Producto no encontrado
          </h2>
          <p className="text-subtitulos mb-6">
            No se proporcionó un identificador de producto.
          </p>
          <div className="flex justify-center">
            <Link
              href="/inventory"
              className="inline-flex items-center px-4 py-2 bg-primary-blue text-white rounded-md hover:bg-primary-blue/90"
            >
              Volver al Inventario
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let productToEdit;
  try {
    const data = await apiClient.get<ApiProduct>(endpoints.products.byId(id));
    productToEdit = transformApiToProduct(data, 0);
  } catch (error) {
    console.error("[EditProductPage] Error fetching product:", error);

    return (
      <div className="min-h-screen p-8 bg-fondo flex flex-col items-center justify-center">
        <div className="bg-white rounded-md shadow p-8 max-w-lg w-full text-center">
          <h2 className="text-xl font-bold text-titulos mb-4">
            Producto no encontrado
          </h2>
          <p className="text-subtitulos mb-6">
            No se encontró ningún producto con el identificador{" "}
            <strong>{id}</strong>.
          </p>
          <div className="flex justify-center">
            <Link
              href="/inventory"
              className="inline-flex items-center px-4 py-2 bg-primary-blue text-white rounded-md hover:bg-primary-blue/90"
            >
              Volver al Inventario
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-fondo">
      <ModalProvider>
        <ProductForm isEdit={true} initialData={productToEdit} />
      </ModalProvider>
    </div>
  );
}
