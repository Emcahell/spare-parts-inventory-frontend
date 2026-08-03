"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag, X } from "lucide-react";

interface CreateCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Esta función se llamará con el nuevo nombre, simulando el guardado.
  onSave: (name: string) => void;
}

export function CreateCategoryModal({
  isOpen,
  onClose,
  onSave,
}: CreateCategoryModalProps) {
  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    if (categoryName.trim().length < 3) {
      setError("El nombre de la categoría debe tener al menos 3 caracteres.");
      return;
    }

    // Simular guardado
    onSave(categoryName.trim());

    // Limpiar y cerrar
    setCategoryName("");
    setError("");
    onClose();
  };

  const handleClose = () => {
    setCategoryName("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[420px] bg-fondo-cards border-border-custom p-8">
        <DialogHeader>
          <DialogTitle className="text-titulos flex items-center">
            <Tag className="w-5 h-5 mr-4 text-primary-blue" />
            Crear Nueva Categoría
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Input
              id="category-name"
              placeholder="Añade una nueva categoría"
              value={categoryName}
              onChange={(e) => {
                setCategoryName(e.target.value);
                setError("");
              }}
              className="col-span-3 bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue"
            />
          </div>
          {error && <p className="text-xs text-red-500 text-start">{error}</p>}
        </div>

        <DialogFooter className="flex flex-row justify-end space-x-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer"
          >
            <X className="w-4 h-4" />
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleCreate}
            className="bg-primary-blue text-white hover:bg-primary-blue/90 cursor-pointer"
          >
            Crear Categoría
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
