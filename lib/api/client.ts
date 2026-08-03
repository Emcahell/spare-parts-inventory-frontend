import { apiConfig } from "./config";
import { ApiError, TimeoutError, NetworkError } from "./errors";

/**
 * Opciones para las peticiones HTTP
 */
type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Tiempo máximo de espera en ms (default: 10000) */
  timeout?: number;
  /** Número de reintentos en caso de error (default: 2) */
  retries?: number;
};

const DEFAULT_TIMEOUT = 10000; // 10 segundos
const DEFAULT_RETRIES = 2;

/**
 * Cliente HTTP para Server Actions
 *
 * Este cliente se usa exclusivamente en Server Actions para hacer peticiones
 * al backend. Next.js garantiza que las Server Actions se ejecutan en el servidor.
 *
 * Características:
 * - Timeout configurable
 * - Reintentos automáticos en errores de red
 * - Errores tipados (ApiError, TimeoutError, NetworkError)
 *
 * @example
 * ```ts
 * const data = await apiClient.get<MyType>("/api/endpoint");
 * const result = await apiClient.post<MyType>("/api/endpoint", { data });
 * ```
 */
class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = apiConfig.baseUrl;
  }

  /**
   * Normaliza la URL combinando baseUrl y endpoint
   */
  private buildUrl(endpoint: string): string {
    const base = this.baseUrl.replace(/\/+$/, "");
    const path = endpoint.replace(/^\/+/, "");
    return `${base}/${path}`;
  }

  /**
   * Ejecuta fetch con timeout
   */
  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeoutMs: number
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      return response;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new TimeoutError(timeoutMs);
      }
      throw new NetworkError(
        error instanceof Error ? error.message : "Error de conexión"
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Determina si un error permite reintento
   */
  private isRetryable(error: unknown): boolean {
    if (error instanceof NetworkError) return true;
    if (error instanceof TimeoutError) return true;
    if (error instanceof ApiError && error.isServerError()) return true;
    return false;
  }

  /**
   * Espera antes de reintentar (backoff exponencial)
   */
  private async wait(attempt: number): Promise<void> {
    const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  /**
   * Realiza una petición HTTP con timeout y reintentos
   */
  private async request<T>(
    endpoint: string,
    method: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const {
      body,
      headers,
      timeout = DEFAULT_TIMEOUT,
      retries = DEFAULT_RETRIES,
      ...fetchOptions
    } = options;

    const url = this.buildUrl(endpoint);
    const defaultHeaders = apiConfig.getHeaders();

    const requestOptions: RequestInit = {
      ...fetchOptions,
      method,
      headers: {
        ...defaultHeaders,
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    };

    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        if (attempt > 0) {
          await this.wait(attempt);
          if (process.env.NODE_ENV === "development") {
            console.log(
              `[API] Reintento ${attempt}/${retries}: ${method} ${url}`
            );
          }
        } else if (process.env.NODE_ENV === "development") {
          console.log(`[API] ${method} ${url}`);
        }

        const response = await this.fetchWithTimeout(
          url,
          requestOptions,
          timeout
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new ApiError(response.status, response.statusText, errorData);
        }

        // Si la respuesta está vacía (ej: DELETE exitoso)
        const contentType = response.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          return undefined as T;
        }

        return response.json();
      } catch (error) {
        lastError = error;

        // Solo reintentar si es un error recuperable y quedan intentos
        if (!this.isRetryable(error) || attempt === retries) {
          if (process.env.NODE_ENV === "development") {
            console.error(`[API Error] ${method} ${url}:`, error);
          }
          throw error;
        }
      }
    }

    throw lastError;
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, "GET", options);
  }

  async post<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, "POST", { ...options, body });
  }

  async put<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, "PUT", { ...options, body });
  }

  async patch<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, "PATCH", { ...options, body });
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, "DELETE", options);
  }
}

// Instancia singleton exportada
export const apiClient = new ApiClient();
