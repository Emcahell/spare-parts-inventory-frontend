export interface Falla {
  id: string;
  nombreProducto: string;
  fecha: Date;
  contador: number;
  notas?: string;
}

export type FailuresQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
};
