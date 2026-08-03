// Re-export all features
// Note: Components with "use client" should be imported directly from their feature folder
// Note: Import types directly from feature folders to avoid naming conflicts

// Inventory exports
export {
  type TProduct,
  type TCategory,
  type TBrand,
  type TSupplier,
  type PaginatedResponse,
  type ProductsQueryParams,
  categoriesData,
  brandsData,
  suppliersData,
} from "./inventory";

// Debts exports
export {
  type TDebt,
  type TDebtForm,
  type TPayment as TDebtPayment,
  type DebtsQueryParams,
} from "./debts";

// Sales exports
export {
  type TSales,
  type TSalesStatus,
  type TSalesPlatform,
  type TCustomerType,
  type TPaymentMethod,
  type TPayment as TSalePayment,
  type TProductSaleItem,
  type SalesQueryParams,
  customerTypes,
  paymentMethods,
} from "./sales";
