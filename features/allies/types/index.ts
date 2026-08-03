export type PartnerType =
  | "Aliado Comercial"
  | "Persona de Confianza"
  | "Proveedor"
  | "Cliente";

export interface TAlly {
  id: string;
  nombre: string;
  tipo: PartnerType;
  cedulaRif: string;
  direccion: string;
  telefono: string;
  email: string;
}

export type AlliesQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  type?: PartnerType | "Todos";
};
