import { MOCK_GASTOS } from "@/types";
import { ExpenseForm } from "@/features/expenses/components/ExpenseForm";
import { use } from "react";

export default function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const gasto = MOCK_GASTOS.find((g) => g.id === id);

  if (!gasto) {
    return (
      <div className="p-8 bg-fondo min-h-screen flex items-center justify-center">
        <p className="text-titulos">Gasto no encontrado</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-fondo min-h-screen">
      <ExpenseForm initialData={gasto} isEditing={true} />
    </div>
  );
}
