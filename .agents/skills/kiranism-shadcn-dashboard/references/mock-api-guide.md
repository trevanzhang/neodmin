# Mock API guide

The bundled mock stores are server-only demo data sources. They should imitate the final repository interface without leaking Faker, mutable stores, or server modules into browser bundles.

## Contracts

Define entity and payload types in the feature:

```tsx
// src/features/orders/api/types.ts
export interface Order {
  id: number;
  customer: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  updated_at: string;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

export interface OrdersResponse {
  items: Order[];
  total_items: number;
}

export interface OrderMutationPayload {
  customer: string;
  status: OrderStatus;
  total: number;
}
```

Mock files import these types. Do not define the canonical entity type inside the mock and re-export it from the feature.

## Store behavior

- Seed Faker before initialization so development and build output are repeatable.
- Keep all mutations in memory and document that they are not durable.
- Compute new IDs from the maximum existing ID plus one.
- Apply filtering and sorting before pagination.
- Return the total before pagination.
- Throw or return a clear not-found result for unknown IDs.
- Simulated latency is acceptable for demos but should be easy to remove.

## Server-only service

Only `service.ts` imports the mock store:

```tsx
import 'server-only';
import { fakeOrders } from '@/constants/mock-api-orders';
import type {
  OrderFilters,
  OrderMutationPayload,
  OrdersResponse
} from './types';

export function getOrders(filters: OrderFilters): Promise<OrdersResponse> {
  return fakeOrders.getOrders(filters);
}

export function createOrder(payload: OrderMutationPayload): Promise<Order> {
  return fakeOrders.createOrder(payload);
}
```

## Route Handler

The browser reaches the service through a validated Route Handler:

```tsx
export async function POST(request: Request) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const parsed = await parseJsonBody(request, orderMutationSchema);
  if (!parsed.success) return parsed.response;

  const order = await createOrder(parsed.data);
  return Response.json(order, { status: 201 });
}
```

Use `src/lib/api-route.ts` for content type, JSON, search-param, positive-ID, and demo mutation validation.

## Browser client

`client.ts` uses `apiClient`; browser queries and mutations import only this file:

```tsx
export function createOrder(payload: OrderMutationPayload): Promise<Order> {
  return apiClient<Order>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
```

## Dependency graph

```text
Client component -> client.ts -> /api/orders -> service.ts -> mock store
Server component -> server-queries.ts --------> service.ts -> mock store
```

When connecting a real backend, replace the implementation behind `service.ts` while preserving shared contracts and Route Handler validation. Add real authentication and authorization before enabling mutations in production.
