import Link from "next/link";
import { format } from "date-fns";
import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MOCK_GASTOS } from "@/types";
import { use } from "react";

export default function ExpenseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const gasto = MOCK_GASTOS.find((g) => g.id === id);

  if (!gasto) return <div className="p-8">Gasto no encontrado</div>;

  const badgeStyle =
    gasto.tipo === "Operativo"
      ? "bg-blue-100 text-blue-700"
      : "bg-green-100 text-green-700";

  return (
    <div className="max-w-2xl p-8 bg-fondo min-h-screen mx-auto">
      <Link
        href="/expenses"
        className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
        title="Volver a Gastos"
      >
        <ChevronLeft className="w-6 h-6" /> Volver a Gastos
      </Link>
      <div className="w-full max-w-2xl bg-fondo-cards border border-border-custom rounded-xl shadow-md p-8 h-fit">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-titulos">
              Detalles del Gasto
            </h1>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase tracking-wide">
                Nombre del Gasto
              </h3>
              <p className="text-lg font-medium text-titulos mt-2">
                {gasto.nombre}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase tracking-wide">
                Monto
              </h3>
              <p className="text-xl font-bold text-titulos mt-2">
                ${gasto.monto.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase tracking-wide">
                Fecha
              </h3>
              <p className="text-base text-titulos mt-2">
                {format(gasto.fecha, "dd/MM/yyyy")}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-subtitulos uppercase tracking-wide">
                Tipo
              </h3>
              <div className="mt-2">
                <Badge
                  className={`${badgeStyle} px-3 py-1 text-sm font-normal rounded-full hover:${badgeStyle} border-0`}
                >
                  {gasto.tipo}
                </Badge>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <h3 className="text-sm font-medium text-subtitulos uppercase tracking-wide">
              Detalles
            </h3>
            <div className="bg-fondo p-4 rounded-lg mt-3 text-subtitulos min-h-[100px] border border-border-custom">
              {gasto.notas ||
                "No hay notas adicionales registradas para este gasto."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
