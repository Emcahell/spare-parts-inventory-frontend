"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Gasto } from "@/types";

// Esquema de validación
const formSchema = z.object({
  nombre: z.string().min(2, "El nombre es requerido."),
  monto: z
    .string()
    .min(1, "El monto es requerido.")
    .refine(
      (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
      "El monto debe ser mayor a 0."
    ),
  tipo: z.enum(["Operativo", "Personal"] as const, {
    message: "Seleccione un tipo.",
  }),
  fecha: z.date({
    message: "La fecha es requerida.",
  }),
  notas: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ExpenseFormProps {
  initialData?: Gasto | null;
  isEditing?: boolean;
}

export function ExpenseForm({
  initialData,
  isEditing = false,
}: ExpenseFormProps) {
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: initialData?.nombre || "",
      monto: (initialData?.monto || 0).toString(),
      tipo: initialData?.tipo || "Operativo",
      fecha: initialData?.fecha || new Date(),
      notas: initialData?.notas || "",
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log(isEditing ? "Actualizando Gasto..." : "Creando Gasto...", data);
    router.push("/expenses");
  };

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <Link
        href="/expenses"
        className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
        title="Volver a Gastos"
      >
        <ChevronLeft className="w-6 h-6" /> Volver a Gastos
      </Link>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-titulos">
          {isEditing ? "Editar Gasto" : "Crear Gasto"}
        </h1>
        <p className="text-subtitulos mt-1">
          {isEditing
            ? "Modifica los detalles del gasto seleccionado."
            : "Completa el formulario para registrar un nuevo gasto."}
        </p>
      </div>

      <div className="bg-fondo-cards border rounded-xl shadow-md p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-subtitulos font-medium">
                    Nombre Gasto
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Alquiler de Oficina"
                      {...field}
                      className="bg-fondo border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="monto"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-subtitulos font-medium">
                      Monto
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 text-subtitulos">
                          $
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          className="pl-7 bg-fondo border-border-custom focus-visible:ring-primary-blue"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-subtitulos font-medium">
                      Tipo
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-fondo">
                          <SelectValue placeholder="Seleccione tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Operativo">Operativo</SelectItem>
                        <SelectItem value="Personal">Personal</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="fecha"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-subtitulos font-medium">
                    Fecha
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal bg-fondo",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "MM/dd/yyyy")
                          ) : (
                            <span>Seleccione una fecha</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-subtitulos font-medium">
                    Notas (Opcional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Añade una descripción o detalles adicionales..."
                      className="resize-none min-h-[120px] bg-fondo border-border-custom focus-visible:ring-primary-blue"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="bg-fondo-cards border-border-custom hover:bg-fondo text-subtitulos hover:text-titulos cursor-pointer"
                onClick={() => router.back()}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-primary-blue hover:bg-primary-blue/80 min-w-[140px] cursor-pointer"
              >
                {isEditing ? "Guardar Cambios" : "Crear Gasto"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
