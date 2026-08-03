import { AddEditSalesProduct as AddEditSaleProductsPage } from "@/features/sales/components";

export const runtime = "edge";

export default function AddProductsToSalePage({
  params,
}: {
  params: { id: string };
}) {
  const saleId = params?.id;

  return <AddEditSaleProductsPage isEdit={true} saleId={saleId} />;
}
