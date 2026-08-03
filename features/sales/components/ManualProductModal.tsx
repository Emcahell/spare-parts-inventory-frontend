"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PackagePlus, X } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Esquema local para la modal
const ManualProductSchema = z.object({
  name: z.string().min(3, { message: "El nombre es obligatorio." }),
  price: z.coerce
    .number()
    .min(0.01, { message: "El precio debe ser mayor a 0." }),
});

interface ManualProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, price: number) => void;
}

export function ManualProductModal({
  isOpen,
  onClose,
  onSave,
}: ManualProductModalProps) {
  const form = useForm<z.infer<typeof ManualProductSchema>>({
    resolver: zodResolver(ManualProductSchema) as unknown as Resolver<
      z.infer<typeof ManualProductSchema>
    >,
    defaultValues: { name: "", price: 0 },
  });

  const handleSave = (values: z.infer<typeof ManualProductSchema>) => {
    onSave(values.name, values.price);
    form.reset();
    onClose();
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] bg-fondo-cards border-border-custom">
        <DialogHeader>
          <DialogTitle className="text-titulos flex items-center">
            <PackagePlus className="w-5 h-5 mr-4 text-primary-blue" />
            Añadir Producto Manual
          </DialogTitle>
          <DialogDescription className="text-subtitulos">
            Añade un producto a la venta que no está en el inventario.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-titulos">
                    Nombre del Producto
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Aceite de Motor Genérico"
                      className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-titulos">
                    Precio Unitario ($)
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4 flex flex-row justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer"
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer"
              >
                Añadir a la Venta
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
