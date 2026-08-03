export type DolarRate = {
  fuente: string;
  nombre: string;
  comprar: null | number;
  venta: null | number;
  promedio: null | number;
  fecha: string;
};

export const fetchOficialDolarRate = async (): Promise<DolarRate> => {
  const response = await fetch("https://ve.dolarapi.com/v1/dolares/oficial");

  if (!response.ok) {
    throw new Error(`Error al obtener tasa oficial: ${response.status}`);
  }

  const data = await response.json();
  return data;
};

export const fetchBinanceDolarRate = async (): Promise<DolarRate> => {
  const response = await fetch("https://ve.dolarapi.com/v1/dolares/paralelo");

  if (!response.ok) {
    throw new Error(`Error al obtener tasa de Binance: ${response.status}`);
  }

  const data = await response.json();
  return data;
};
