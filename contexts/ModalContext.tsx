"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";

interface ModalState {
  isOpen: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmText: string;
  cancelText: string;
  hideCancel?: boolean;
}

interface ModalContextType {
  openModal: (options: Omit<ModalState, "isOpen">) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

interface ModalProviderProps {
  children: ReactNode;
}

export function ModalProvider({ children }: ModalProviderProps) {
  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
    confirmText: "Aceptar",
    cancelText: "Cancelar",
    hideCancel: false,
  });

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const openModal = (options: Omit<ModalState, "isOpen">) => {
    setModalState({
      isOpen: true,
      ...options,
      confirmText: options.confirmText || "Aceptar",
      cancelText: options.cancelText || "Cancelar",
    });
  };

  const handleConfirm = () => {
    modalState.onConfirm();
    closeModal();
  };

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}
      {/* Renderizar el modal globalmente */}
      <DeleteConfirmationModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        title={modalState.title}
        description={modalState.description}
        onConfirm={handleConfirm}
        confirmText={modalState.confirmText}
        cancelText={modalState.cancelText}
      />
    </ModalContext.Provider>
  );
}

// hook personalizado useModal
export const useModal = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error("useModal debe ser usado dentro de un ModalProvider");
  }
  return context;
};
