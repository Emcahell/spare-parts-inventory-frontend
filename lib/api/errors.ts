/**
 * Errores personalizados para la API
 *
 * Proporciona errores tipados y descriptivos para mejor manejo de errores.
 */

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly data?: unknown
  ) {
    super(`Error ${status}: ${statusText}`);
    this.name = "ApiError";
  }

  /**
   * Verifica si es un error de autenticación (401)
   */
  isUnauthorized(): boolean {
    return this.status === 401;
  }

  /**
   * Verifica si es un error de permisos (403)
   */
  isForbidden(): boolean {
    return this.status === 403;
  }

  /**
   * Verifica si el recurso no existe (404)
   */
  isNotFound(): boolean {
    return this.status === 404;
  }

  /**
   * Verifica si es un error del servidor (5xx)
   */
  isServerError(): boolean {
    return this.status >= 500;
  }
}

/**
 * Error de timeout cuando la petición tarda demasiado
 */
export class TimeoutError extends Error {
  constructor(public readonly timeoutMs: number) {
    super(`La petición tardó más de ${timeoutMs}ms`);
    this.name = "TimeoutError";
  }
}

/**
 * Error de red cuando no hay conexión
 */
export class NetworkError extends Error {
  constructor(message = "Error de conexión") {
    super(message);
    this.name = "NetworkError";
  }
}
