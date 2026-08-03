import { SaleForm } from "@/features/sales/components";
import { salesData, TSales } from "@/types";

export const runtime = "edge";

interface EditSalePageProps {
  params:
    | {
        id: string;
      }
    | Promise<{ id: string }>;
}

export default async function EditSalePage({ params }: EditSalePageProps) {
  const resolvedParams = (await params) as { id: string };
  const id = resolvedParams?.id;

  // Buscar por id, transactionId, o por número si se pasa sin prefijo
  const saleToEdit: TSales | undefined = salesData.find((s) => {
    if (!id) return false;
    if (s.id === id) return true;
    if (s.transactionId === id) return true;
    if (id === String(s.id).replace(/^s/, "")) return true;
    return false;
  });

  if (!saleToEdit) {
    return (
      <div className="min-h-screen p-8 bg-fondo">
        <div className="max-w-4xl mx-auto bg-fondo-cards rounded-lg p-8 shadow-md border border-border-custom text-center">
          <h1 className="text-2xl font-bold text-red-500">
            Venta no encontrada
          </h1>
          <p className="text-subtitulos mt-2">
            No se pudo cargar la venta con ID: {id ?? "(sin id)"}.
          </p>
        </div>
      </div>
    );
  }

  return <SaleForm isEdit={true} initialData={saleToEdit} />;
}
