import { ProductForm } from "@/features/inventory/components";
import { ModalProvider } from "@/contexts/ModalContext";

export default function AddNewProductPage() {
  return (
    <div className="min-h-screen p-8 bg-fondo">
      <ModalProvider>
        <ProductForm isEdit={false} />
      </ModalProvider>
    </div>
  );
}
