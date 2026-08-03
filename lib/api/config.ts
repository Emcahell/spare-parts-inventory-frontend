/**
 * Configuración centralizada de la API
 *
 * Este archivo contiene toda la configuración necesaria para las peticiones al backend.
 * Las Server Actions usan esta configuración automáticamente.
 *
 * Variables de entorno:
 * - API_BASE_URL: URL base del backend (solo servidor)
 * - API_KEY: Token de autenticación (solo servidor)
 * - NEXT_PUBLIC_API_BASE_URL: Fallback para URL base
 * - NEXT_PUBLIC_API_KEY: Fallback para API key
 */

const API_BASE_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://spare-parts-inventory-backend-d3kw.onrender.com";

const API_KEY = process.env.API_KEY || process.env.NEXT_PUBLIC_API_KEY || "";

/**
 * Obtiene los headers necesarios para las peticiones HTTP
 */
export function getApiHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (API_KEY) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }

  return headers;
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
  getHeaders: getApiHeaders,
} as const;
