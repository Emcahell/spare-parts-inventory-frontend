import Link from "next/link";
import { format } from "date-fns";
import { ChevronLeft } from "lucide-react";
import { MOCK_FALLAS } from "@/types";

export default async function FailureDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = MOCK_FALLAS.find((f) => f.id === id);

  if (!data) return <div className="p-8">Falla no encontrada</div>;

  return (
    <div className="max-w-3xl min-h-screen mx-auto mt-6 bg-fondo">
      <Link
        href="/failures"
        className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
        title="Volver a Fallas">
        <ChevronLeft className="w-6 h-6" /> Volver a Fallas
      </Link>
      <div className="w-full max-w-2xl bg-fondo-cards border rounded-lg shadow-md p-8 h-fit">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-titulos">Detalles de Falla</h1>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-medium text-subtitulos uppercase">
              Producto
            </h3>
            <p className="text-lg font-medium text-titulos mt-1">
              {data.nombreProducto}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase">
                Fecha Registrada
              </h3>
              <p className="text-lg text-titulos mt-1">
                {format(data.fecha, "dd/MM/yyyy")}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase">
                Contador de Fallas
              </h3>
              <p className="text-lg text-titulos mt-1">{data.contador}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-subtitulos uppercase">
              Notas Adicionales
            </h3>
            <div className="bg-fondo p-4 rounded-md mt-2 text-subtitulos min-h-[100px]">
              {data.notas || "Sin notas registradas."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
