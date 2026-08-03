import { TProduct } from "../types";

// Componente para el estado del Stock
export const StockStatus = ({
  stock,
  status,
}: {
  stock: number;
  status: TProduct["stockStatus"];
}) => {
  const color =
    status === "In Stock"
      ? "text-green-500"
      : status === "Low Stock"
      ? "text-yellow-500"
      : "text-red-500";
  const bgColor =
    status === "In Stock"
      ? "bg-green-200/30"
      : status === "Low Stock"
      ? "bg-yellow-200/30"
      : "bg-red-200/30";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5  text-[0.7rem] font-medium ${color} ${bgColor}`}
    >
      {status === "In Stock" && "Disponible"}
      {status === "Low Stock" && "Por Agotar"}
      {status === "Out of Stock" && "Agotado"}
      <span className="ml-1 font-bold">({stock})</span>
    </span>
  );
};
