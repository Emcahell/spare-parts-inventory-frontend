import { ProductTable } from "@/features/inventory/components";
import { ModalProvider } from "@/contexts/ModalContext";

export default function InventoryPage() {
  return (
    <div className="p-8 bg-fondo">
      <ModalProvider>
        <ProductTable />
      </ModalProvider>
    </div>
  );
}
