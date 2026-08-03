"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  DollarSign,
  Trash2,
  Pencil,
  XCircle,
  CheckCircle,
  ChevronLeft,
} from "lucide-react";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { TPayment, TDebtForm } from "../types";

const debtTypeEnum = z.enum(["Por Cobrar", "Por Pagar"] as const);

const debtFormSchema = z.object({
  debtorName: z
    .string()
    .min(3, "El nombre del deudor es requerido (mínimo 3 caracteres)."),
  amountOwed: z.number().min(0.01, "El monto adeudado debe ser mayor a 0."),
  dueDate: z.string().min(1, "La fecha de vencimiento es requerida."),
  type: debtTypeEnum,
  notes: z.string().optional(),
});

const mockEditDebt: TDebtForm = {
  id: "d3",
  debtorName: "Luis Hernandez",
  amountOwed: 120.0,
  dueDate: "2024-05-20",
  type: "Por Pagar",
  notes: "Suministro de insumos de limpieza del mes de abril.",
  initialPayments: [
    { id: "p1", amount: 60.0, date: "2024-05-10" },
    { id: "p2", amount: 30.0, date: "2024-05-15" },
  ],
};

interface AddEditDebtFormProps {
  mode: "add" | "edit";
  initialData?: TDebtForm;
  debtId?: string;
}

export default function AddEditDebtForm({
  mode,
  initialData = mockEditDebt,
}: AddEditDebtFormProps) {
  const router = useRouter();
  const isEditMode = mode === "edit";
  const defaultData: TDebtForm = isEditMode
    ? initialData // Datos pre-cargados para edicin
    : {
        id: null,
        debtorName: "",
        amountOwed: 0,
        dueDate: "",
        type: "Por Cobrar",
        notes: "",
        initialPayments: [],
      };

  const [formData, setFormData] = useState(defaultData);
  const [errors, setErrors] = useState<z.ZodIssue[]>([]);
  const [newPaymentAmount, setNewPaymentAmount] = useState<number | null>(null);
  const [newPaymentDate, setNewPaymentDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [currentPayments, setCurrentPayments] = useState<TPayment[]>(
    defaultData.initialPayments
  );
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingPayment, setEditingPayment] = useState<TPayment | null>(null);
  const [editPaymentAmount, setEditPaymentAmount] = useState<number | null>(
    null
  );

  const initialFormString = JSON.stringify({
    ...defaultData,
    initialPayments: [],
  });
  const initialPaymentsString = JSON.stringify(defaultData.initialPayments);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  const totalAbonado = useMemo(() => {
    return currentPayments.reduce((sum, payment) => sum + payment.amount, 0);
  }, [currentPayments]);

  const balancePending = useMemo(() => {
    return formData.amountOwed - totalAbonado;
  }, [formData.amountOwed, totalAbonado]);

  const isFormModified = useMemo(() => {
    if (!isEditMode) return true; // Siempre activo en modo add

    const currentData = { ...formData, initialPayments: [] }; // Excluir pagos
    const currentFormString = JSON.stringify(currentData);
    const currentPaymentsString = JSON.stringify(currentPayments);

    return (
      currentFormString !== initialFormString ||
      currentPaymentsString !== initialPaymentsString
    );
  }, [
    isEditMode,
    formData,
    currentPayments,
    initialFormString,
    initialPaymentsString,
  ]);

  const handleChange = (
    field: keyof TDebtForm,
    value: string | number | "Por Cobrar" | "Por Pagar"
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => prev.filter((e) => e.path[0] !== field));
  };

  const handleCancel = () => {
    if (!isEditMode) {
      router.push("/debts");
      return;
    }

    console.log("Cancelando edición de deuda");
    setMessage({
      type: "error",
      text: "Operación cancelada. No se guardó ningún cambio.",
    });
    setTimeout(() => {
      setMessage(null);
      console.log("Redirigiendo a /debts");
      router.push("/debts");
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditMode && !isFormModified) {
      setMessage({ type: "error", text: "No hay cambios para guardar." });
      return;
    }

    const result = debtFormSchema.safeParse(formData);

    if (!result.success) {
      setErrors(result.error.issues);
      setMessage({
        type: "error",
        text: "Los campos del formulario no pueden ir vacios.",
      });
      return;
    }

    console.log(`Ejecutando ${isEditMode ? "EDITAR" : "AÑADIR"} DEUDA...`);
    console.log("Datos de la Deuda:", result.data);
    console.log("Abonos (Pagos) a registrar:", currentPayments);

    setMessage({
      type: "success",
      text: `¡Deuda ${
        isEditMode ? "editada" : "añadida"
      } y guardada exitosamente!`,
    });

    setTimeout(() => {
      setMessage(null);
      router.push("/debts");
    }, 2000);
  };

  const handleAddPayment = () => {
    if (!newPaymentAmount || newPaymentAmount <= 0) {
      setMessage({
        type: "error",
        text: "Debes ingresar un monto de abono válido.",
      });
      return;
    }
    if (formData.amountOwed <= 0) {
      setMessage({
        type: "error",
        text: "Debes ingresar primero el monto adeudado antes de registrar abonos.",
      });
      return;
    }

    if (newPaymentAmount > balancePending) {
      setMessage({
        type: "error",
        text: `El abono excede el balance pendiente ($${balancePending.toFixed(
          2
        )}).`,
      });
      return;
    }

    const newPayment: TPayment = {
      id: crypto.randomUUID(), // Genera un ID temporal para el nuevo abono
      amount: newPaymentAmount,
      date: newPaymentDate,
    };

    setCurrentPayments((prev) => [...prev, newPayment]);
    setNewPaymentAmount(null);
    setNewPaymentDate(new Date().toISOString().split("T")[0]);
    setMessage({ type: "success", text: "Abono añadido." });
  };

  const handleRemovePayment = (id: string) => {
    setCurrentPayments((prev) => prev.filter((p) => p.id !== id));
    setMessage({ type: "success", text: "Abono eliminado." });
  };

  const handleEditPayment = (id: string) => {
    const paymentToEdit = currentPayments.find((p) => p.id === id);
    if (!paymentToEdit) return;

    setEditingPayment(paymentToEdit);
    setEditPaymentAmount(paymentToEdit.amount);
    console.log(`Editar abono con ID: ${id}`);
  };

  const handleCancelEditPayment = () => {
    setEditingPayment(null);
    setEditPaymentAmount(null);
  };

  const handleSaveEditPayment = () => {
    if (!editingPayment) return;

    if (editPaymentAmount === null || editPaymentAmount <= 0) {
      setMessage({
        type: "error",
        text: "Debes ingresar un monto de abono válido.",
      });
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    setCurrentPayments((prev) =>
      prev.map((p) =>
        p.id === editingPayment.id
          ? { ...p, amount: editPaymentAmount, date: today }
          : p
      )
    );

    setMessage({ type: "success", text: "Abono actualizado correctamente." });
    setEditingPayment(null);
    setEditPaymentAmount(null);
  };

  const getError = (field: string) =>
    errors.find((e) => e.path[0] === field)?.message;

  return (
    <div className="min-h-screen bg-fondo p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/debts"
          className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
          title="Volver a Deudas"
        >
          <ChevronLeft className="w-6 h-6" /> Volver a Deudas
        </Link>
        <h1 className="text-3xl font-bold text-titulos mb-2">
          {isEditMode ? "Editar Deuda" : "Añadir Nueva Deuda"}
        </h1>
        <CardDescription className="mb-8 text-subtitulos">
          {isEditMode
            ? "Actualiza los detalles de este registro de deuda."
            : "Rellena los detalles a continuación para añadir un nuevo registro de deuda."}
        </CardDescription>

        <form onSubmit={handleSubmit}>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-xl text-titulos">
                Datos Principales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="debtorName" className="text-titulos mb-1">
                    Nombre del Deudor
                  </Label>
                  <Input
                    id="debtorName"
                    placeholder="E.g. Juan Pérez"
                    value={formData.debtorName}
                    onChange={(e) => handleChange("debtorName", e.target.value)}
                    className={
                      getError("debtorName")
                        ? "border-red-500"
                        : "bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
                    }
                  />
                  {getError("debtorName") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("debtorName")}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="amountOwed" className="text-titulos mb-1">
                    Monto Adeudado ($)
                  </Label>
                  <Input
                    id="amountOwed"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amountOwed || ""}
                    onChange={(e) =>
                      handleChange(
                        "amountOwed",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className={
                      getError("amountOwed")
                        ? "border-red-500"
                        : "bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
                    }
                  />
                  {getError("amountOwed") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("amountOwed")}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="dueDate" className="text-titulos mb-1">
                    Fecha de Vencimiento
                  </Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => handleChange("dueDate", e.target.value)}
                    className={
                      getError("dueDate")
                        ? "border-red-500"
                        : "bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
                    }
                  />
                  {getError("dueDate") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("dueDate")}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="type" className="text-titulos mb-1">
                    Tipo de Deuda
                  </Label>
                  <Select
                    onValueChange={(value: "Por Cobrar" | "Por Pagar") =>
                      handleChange("type", value)
                    }
                    value={formData.type}
                  >
                    <SelectTrigger
                      id="type"
                      className={getError("type") ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Por Cobrar">Por Cobrar</SelectItem>
                      <SelectItem value="Por Pagar">Por Pagar</SelectItem>
                    </SelectContent>
                  </Select>
                  {getError("type") && (
                    <p className="text-sm text-red-500 mt-1">
                      {getError("type")}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="notes" className="text-titulos mb-1">
                  Notas (Opcional)
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Detalles relevantes de la deuda..."
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  className="bg-fondo-cards text-subtitulos border border-border-custom focus-visible:ring-primary-blue"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8" id="abonos">
            <CardHeader>
              <CardTitle className="text-xl text-titulos">
                Registrar nuevo abono
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentPayments.length > 0 && (
                <div className="mb-6 space-y-3 p-4 border rounded-md bg-fondo">
                  <h3 className="text-md font-semibold text-titulos">
                    Historial de Abonos Registrados
                  </h3>
                  {currentPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex justify-between items-center py-2 border-b last:border-b-0"
                    >
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <p className="font-medium text-titulos">
                          ${payment.amount.toFixed(2)}
                        </p>
                        <span className="text-sm text-subtitulos">
                          ({payment.date})
                        </span>
                      </div>
                      <div className="space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          type="button"
                          onClick={() => payment.id && handleEditPayment(payment.id)}
                          className="text-primary-blue hover:text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
                          title="Editar Abono"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          type="button"
                          onClick={() => payment.id && handleRemovePayment(payment.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                          title="Eliminar Abono"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Añadir Nuevo Abono */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 items-end">
                  <div className="col-span-1">
                    <Label
                      htmlFor="newPaymentAmount"
                      className="text-titulos mb-1"
                    >
                      Monto del Abono ($)
                    </Label>
                    <Input
                      id="newPaymentAmount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newPaymentAmount ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        const parsed = parseFloat(value);
                        setNewPaymentAmount(isNaN(parsed) ? null : parsed);
                      }}
                      className="border border-border-custom focus-visible:ring-primary-blue"
                    />
                  </div>
                  <div className="col-span-1">
                    <Label
                      htmlFor="newPaymentDate"
                      className="text-titulos mb-1"
                    >
                      Fecha de Abono
                    </Label>
                    <Input
                      id="newPaymentDate"
                      type="date"
                      value={newPaymentDate}
                      onChange={(e) => setNewPaymentDate(e.target.value)}
                      className="border border-border-custom focus-visible:ring-primary-blue"
                    />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <Button
                      type="button"
                      onClick={handleAddPayment}
                      className="w-full bg-green-600 hover:bg-green-600/80 cursor-pointer"
                      disabled={
                        newPaymentAmount === null ||
                        newPaymentAmount <= 0 ||
                        (isEditMode
                          ? balancePending <= 0
                          : formData.amountOwed <= 0) ||
                        (isEditMode
                          ? newPaymentAmount > balancePending
                          : newPaymentAmount > formData.amountOwed)
                      }
                    >
                      Agregar Abono
                    </Button>
                  </div>
                </div>
              </div>
              {message && (
                <div
                  className={`p-4 mt-6 rounded-md text-sm font-medium ${
                    message.type === "success"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  } flex items-center`}
                >
                  {message.type === "success" ? (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  {message.text}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mb-8 p-6 bg-fondo-cards border-border-custom">
            <div className="flex justify-between items-center text-sm mb-2">
              <span className="text-subtitulos">Monto Adeudado Total:</span>
              <span className="font-semibold text-titulos">
                ${formData.amountOwed.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm mb-2">
              <span className="text-subtitulos">Total Abonado:</span>
              <span className="font-semibold text-green-600">
                -${totalAbonado.toFixed(2)}
              </span>
            </div>
            <Separator className="my-2 bg-border-custom" />
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-titulos">
                Balance Pendiente:
              </span>
              <span
                className={`text-2xl font-extrabold ${
                  balancePending > 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                ${balancePending.toFixed(2)}
              </span>
            </div>
          </Card>

          <div className="flex justify-end space-x-4 mt-8">
            <Button
              variant="outline"
              onClick={handleCancel}
              type="button"
              className="text-subtitulos hover:text-titulos cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
              disabled={isEditMode && !isFormModified}
            >
              {isEditMode ? "Guardar Cambios" : "Añadir Deuda"}
            </Button>
          </div>
        </form>
      </div>

      {/* Modal para editar Abono */}
      {editingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-fondo-cards rounded-lg shadow-md p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold mb-4 text-titulos">
              Editar Abono
            </h2>
            <div className="mb-4">
              <Label htmlFor="editPaymentAmount" className="text-titulos mb-1">
                Monto del Abono ($)
              </Label>
              <Input
                id="editPaymentAmount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={editPaymentAmount ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  const parsed = parseFloat(value);
                  setEditPaymentAmount(isNaN(parsed) ? null : parsed);
                }}
                className="border border-border-custom focus-visible:ring-primary-blue"
              />
            </div>
            <div className="flex justify-end space-x-2 mt-8">
              <Button
                variant="outline"
                type="button"
                onClick={handleCancelEditPayment}
                className="text-subtitulos hover:text-titulos cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer"
                onClick={handleSaveEditPayment}
              >
                Guardar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
