export type DebtType = "Por Cobrar" | "Por Pagar";
export type DebtStatus = "Paid" | "Partially Paid" | "Outstanding" | "Overdue";

export interface TPayment {
  id?: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export interface TDebt {
  id: string;
  debtorName: string;
  amountOwed: number;
  amountPaid: number;
  dueDate: string;
  type: DebtType;
  notes: string;
  payments: TPayment[];
  status: DebtStatus;
}

export interface TDebtForm {
  id: string | null; // Null si es nuevo
  debtorName: string;
  amountOwed: number;
  dueDate: string;
  type: DebtType;
  notes: string;
  initialPayments: TPayment[]; // Pagos ya registrados
}

export type DebtsQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  type?: DebtType;
  status?: DebtStatus;
};
