"use client";

import { useState } from "react";
import { TProduct } from "@/types";

interface ConfirmationModalState<T extends { id: string }> {
  isOpen: boolean;
  product?: T;
}

interface UseConfirmationModal<T extends { id: string }> {
  modalState: ConfirmationModalState<T>;
  openConfirmation: (product: T) => void;
  closeConfirmation: () => void;
  handleConfirm: (onDelete: (id: string) => void) => void;
}

export function useConfirmationModal<
  T extends { id: string } = TProduct
>(): UseConfirmationModal<T> {
  const [modalState, setModalState] = useState<ConfirmationModalState<T>>({
    isOpen: false,
    product: undefined,
  });

  const openConfirmation = (product: T) => {
    setModalState({
      isOpen: true,
      product: product,
    });
  };

  const closeConfirmation = () => {
    setModalState({
      isOpen: false,
      product: undefined,
    });
  };

  const handleConfirm = (onDelete: (id: string) => void) => {
    if (modalState.product) {
      onDelete(modalState.product.id);
    }
    closeConfirmation();
  };

  return {
    modalState,
    openConfirmation,
    closeConfirmation,
    handleConfirm,
  };
}
