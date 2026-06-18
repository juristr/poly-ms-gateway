# poly-ms-gateway

> **Polygraph session:** [impl-cancel-order](https://snapshot.app.trypolygraph.com/orgs/69d94d95f9de2b9cbf80f6c5/sessions/impl-cancel-order-568d33ca) — cross-repo coordination for the PolyShop services.

API gateway for the **PolyShop** demo. This is the **single origin** the browser
frontend (`poly-ms-frontend` on `:5173`) talks to. It listens on **port 3000**,
enables CORS, and reverse-proxies `/api/*` requests to the backend services so
the frontend never needs to know individual service ports.

## Stack

Node 20+, ESM, TypeScript run directly via `tsx` (no build step).
Fastify 5 + `@fastify/http-proxy` + `@fastify/cors` + `@fastify/sensible` +
`close-with-grace`.

## Proxy mappings

Each mapping is a separate `@fastify/http-proxy` registration (its own
encapsulated scope). Headers (incl. `Authorization` and `x-cart-id`) are
forwarded by default.

| Gateway prefix   | Upstream       | rewritePrefix | Example                                       |
| ---------------- | -------------- | ------------- | --------------------------------------------- |
| `/api/auth`      | `AUTH_URL`     | `""`          | `/api/auth/login` -> `AUTH/login`             |
| `/api/products`  | `PRODUCTS_URL` | `/products`   | `/api/products/:id` -> `PRODUCTS/products/:id`|
| `/api/cart`      | `ORDERS_URL`   | `/cart`       | `/api/cart` -> `ORDERS/cart`                   |
| `/api/orders`    | `ORDERS_URL`   | `/orders`     | `/api/orders` -> `ORDERS/orders`               |
| `/api/checkout`  | `ORDERS_URL`   | `/checkout`   | `/api/checkout` -> `ORDERS/checkout`           |

The gateway also serves its own `GET /health` -> `{ "status": "ok" }`.

## Upstream services

| Env var        | Default                 | Service          |
| -------------- | ----------------------- | ---------------- |
| `AUTH_URL`     | `http://localhost:3001` | poly-ms-auth     |
| `PRODUCTS_URL` | `http://localhost:3002` | poly-ms-products |
| `ORDERS_URL`   | `http://localhost:3003` | poly-ms-orders   |
| `PORT`         | `3000`                  | this gateway     |

## Run

```bash
npm install
npm run dev    # tsx watch
npm start      # tsx (no watch)
```

Copy `.env.example` to `.env` to override defaults.
