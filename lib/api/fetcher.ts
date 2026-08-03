/**
 * Cliente HTTP simple para componentes cliente (frontend)
 *
 * Este fetcher se usa en los hooks de React Query para llamar
 * a los Route Handlers de Next.js.
 *
 * @example
 * ```ts
 * // GET
 * const data = await fetcher<Product[]>("/api/products");
 *
 * // POST
 * const created = await fetcher<Product>("/api/products", {
 *   method: "POST",
 *   body: { name: "Nuevo" }
 * });
 * ```
 */

export class FetchError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = "FetchError";
  }
}

type FetcherOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
};

export async function fetcher<T>(
  url: string,
  options: FetcherOptions = {}
): Promise<T> {
  const { method = "GET", body, headers } = options;

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new FetchError(
      response.status,
      errorData?.error || `Error ${response.status}`,
      errorData
    );
  }

  // Manejar respuestas vacías (DELETE exitoso)
  const contentType = response.headers.get("content-type");
  if (!contentType?.includes("application/json")) {
    return undefined as T;
  }

  return response.json();
}
