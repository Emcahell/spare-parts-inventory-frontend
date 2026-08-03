"use client";

import { AddEditDebtForm } from "@/features/debts/components";
import { mockDebts } from "@/types";
import { useParams } from "next/navigation";

export default function EditDebtPage() {
  const params = useParams();
  const id = params?.id?.toString();
  const debt = mockDebts.find((d) => d.id === id);

  if (!debt) {
    return <div className="p-4">Deuda no encontrada.</div>;
  }

  const initialData = {
    id: debt.id,
    debtorName: debt.debtorName,
    amountOwed: debt.amountOwed,
    dueDate: debt.dueDate,
    type: debt.type,
    notes: debt.notes,
    initialPayments: debt.payments.map((payment, index) => ({
      id: `${debt.id}-p${index + 1}`,
      amount: payment.amount,
      date: payment.date,
    })),
  };

  return (
    <AddEditDebtForm mode="edit" initialData={initialData} debtId={debt.id} />
  );
}
