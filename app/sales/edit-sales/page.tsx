import { SaleForm } from "@/features/sales/components";
import { salesData, TSales } from "@/types";

interface EditSalePageProps {
  params: {
    id: string;
  };
}

export default function EditSalePage({ params }: EditSalePageProps) {
  const saleToEdit: TSales | undefined = salesData.find(
    (s) => s.id === params.id
  );

  if (!saleToEdit) {
    return (
      <div className="min-h-screen p-8 bg-fondo">
        <div className="max-w-4xl mx-auto bg-fondo-cards rounded-lg p-8 shadow-md border border-border-custom text-center">
          <h1 className="text-2xl font-bold text-red-500">
            Venta no encontrada
          </h1>
          <p className="text-subtitulos mt-2">
            No se pudo cargar la venta con ID: {params.id}.
          </p>
        </div>
      </div>
    );
  }

  return <SaleForm isEdit={true} initialData={saleToEdit} />;
}
