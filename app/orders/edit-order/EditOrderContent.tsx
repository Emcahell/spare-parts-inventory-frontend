"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { OrderForm } from "@/features/orders/components";

export default function EditOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("id");

  const handleGoBack = () => {
    router.push("/orders");
  };

  if (!orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-lg font-semibold">
            No se ha proporcionado un ID de pedido válido.
          </p>
          <button
            className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
            onClick={handleGoBack}
          >
            Volver a pedidos
          </button>
        </div>
      </div>
    );
  }

  return <OrderForm mode="edit" orderId={orderId} goBack={handleGoBack} />;
}
