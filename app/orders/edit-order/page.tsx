"use client";

import { Suspense } from "react";
import EditOrderContent from "./EditOrderContent";

export default function EditOrderPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <EditOrderContent />
    </Suspense>
  );
}
