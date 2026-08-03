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
import { Factory, X } from "lucide-react";

interface CreateBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

export function CreateBrandModal({
  isOpen,
  onClose,
  onSave,
}: CreateBrandModalProps) {
  const [brandName, setBrandName] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    if (brandName.trim().length < 2) {
      setError("El nombre de la marca debe tener al menos 2 caracteres.");
      return;
    }

    // Simular guardado
    onSave(brandName.trim());

    // Limpiar y cerrar
    setBrandName("");
    setError("");
    onClose();
  };

  const handleClose = () => {
    setBrandName("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] bg-fondo-cards border-border-custom p-8">
        <DialogHeader>
          <DialogTitle className="text-titulos flex items-center">
            <Factory className="w-5 h-5 mr-4 text-primary-blue" />
            Crear Nueva Marca
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Input
              id="brand-name"
              placeholder="Añade una nueva marca"
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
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
            Crear Marca
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
