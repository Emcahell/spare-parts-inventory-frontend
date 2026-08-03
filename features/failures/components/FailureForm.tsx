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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Falla } from "@/types";

const formSchema = z.object({
  nombreProducto: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres."),
  fecha: z.date({
    message: "La fecha es requerida.",
  }),
  contador: z.number().min(1, "El contador debe ser al menos 1."),
  notas: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface FailureFormProps {
  initialData?: Falla | null;
  isEditing?: boolean;
}

export function FailureForm({
  initialData,
  isEditing = false,
}: FailureFormProps) {
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreProducto: initialData?.nombreProducto || "",
      fecha: initialData?.fecha || new Date(),
      contador: initialData?.contador || 1,
      notas: initialData?.notas || "",
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log(isEditing ? "Actualizando..." : "Creando...", data);
    router.push("/failures");
  };

  return (
    <div className="max-w-3xl mx-auto mt-4">
      <Link
        href="/failures"
        className="inline-flex items-center justify-center text-primary-blue rounded-md p-2 mb-6 hover:bg-primary-blue/10"
        title="Volver a Fallas">
        <ChevronLeft className="w-6 h-6" /> Volver a Fallas
      </Link>
      <div className="max-w-3xl mx-auto p-6 bg-fondo-cards border rounded-lg shadow-md ">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-titulos">
            {isEditing ? "Editar Falla" : "Crear Nueva Falla"}
          </h1>
          <p className="text-subtitulos text-sm mt-1">
            {isEditing
              ? "Modifique los campos necesarios para actualizar el registro."
              : "Rellene los campos a continuación para registrar una nueva falla de producto."}
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6">
            <FormField
              control={form.control}
              name="nombreProducto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Nombre de Producto
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Producto Alfa"
                      {...field}
                      className="border-border-custom focus-visible:ring-primary-blue"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="fecha"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="font-semibold text-subtitulos">
                      Fecha de Falla
                    </FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal cursor-pointer",
                              !field.value && "text-subtitulos"
                            )}>
                            {field.value ? (
                              format(field.value, "MM/dd/yyyy")
                            ) : (
                              <span>mm/dd/yyyy</span>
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
                name="contador"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-subtitulos">
                      Contador
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Ej: 5"
                        {...field}
                        className="border-border-custom focus-visible:ring-primary-blue"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-subtitulos">
                    Notas (Opcional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Añada notas adicionales aquí..."
                      className="resize-none min-h-[120px] border-border-custom focus-visible:ring-primary-blue"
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
                onClick={() => router.back()}
                className="text-subtitulos hover:text-titulos cursor-pointer">
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-primary-blue hover:bg-primary-blue/80 cursor-pointer">
                {isEditing ? "Guardar Cambios" : "Crear Falla"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
