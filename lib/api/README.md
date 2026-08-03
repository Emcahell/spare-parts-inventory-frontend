# Arquitectura de API

Este proyecto usa una arquitectura de API en dos capas:

```
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENTE (Browser)                          │
│  ┌─────────────┐     ┌──────────────┐     ┌─────────────────┐  │
│  │ Componentes │────▶│ React Query  │────▶│    fetcher()    │  │
│  │   (hooks)   │     │    Hooks     │     │ /api/products   │  │
│  └─────────────┘     └──────────────┘     └────────┬────────┘  │
└────────────────────────────────────────────────────│────────────┘
                                                     │
                                                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVIDOR (Next.js)                          │
│  ┌──────────────────┐               ┌───────────────────────┐  │
│  │  Route Handlers  │──────────────▶│     apiClient         │  │
│  │  app/api/*.ts    │               │  (Backend externo)    │  │
│  └──────────────────┘               └───────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                                     │
                                                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND EXTERNO                              │
│              spare-parts-inventory-backend                      │
└─────────────────────────────────────────────────────────────────┘
```

## Archivos

| Archivo | Uso | Descripción |
|---------|-----|-------------|
| `fetcher.ts` | Cliente (browser) | Fetch simple para llamar Route Handlers |
| `client.ts` | Servidor (Route Handlers) | Cliente HTTP con reintentos y timeout |
| `config.ts` | Servidor | URL y headers del backend externo |
| `endpoints.ts` | Servidor | Rutas del backend externo |
| `errors.ts` | Ambos | Errores tipados |
| `parsers.ts` | Servidor | Transformación de respuestas |

## Uso

### En componentes cliente (hooks de React Query)

```tsx
// features/inventory/api/products.api.ts
import { fetcher } from "@/lib/api/fetcher";

export async function getProducts() {
  return fetcher<Product[]>("/api/products");
}

// features/inventory/hooks/useProducts.ts
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "../api";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });
}
```

### En Route Handlers (servidor)

```ts
// app/api/products/route.ts
import { apiClient, endpoints } from "@/lib/api";

export async function GET() {
  const data = await apiClient.get(endpoints.products.list());
  return NextResponse.json(data);
}
```

## Flujo de datos

1. **Componente** llama `useProducts()` hook
2. **React Query** ejecuta `getProducts()` del feature
3. **fetcher** hace `GET /api/products` al Route Handler
4. **Route Handler** usa `apiClient.get()` para llamar al backend externo
5. Respuesta viaja de regreso, React Query cachea automáticamente
