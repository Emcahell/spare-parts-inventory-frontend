"use client";

import { useRouter } from "next/navigation";
import { OrderForm } from "@/features/orders/components";

export default function AddOrderPage() {
  const router = useRouter();

  const handleGoBack = () => {
    router.push("/orders");
  };

  return <OrderForm mode="add" goBack={handleGoBack} />;
}
