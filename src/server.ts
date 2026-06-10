import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import httpProxy from "@fastify/http-proxy";
import closeWithGrace from "close-with-grace";

const AUTH_URL = process.env.AUTH_URL || "http://localhost:3001";
const PRODUCTS_URL = process.env.PRODUCTS_URL || "http://localhost:3002";
const ORDERS_URL = process.env.ORDERS_URL || "http://localhost:3003";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(sensible);

// Gateway's own health check (not proxied)
app.get("/health", async () => ({ status: "ok" }));

// Proxy mappings. Each registration gets its own distinct options object so
// upstreams reused across registrations (ORDERS_URL) don't share an undici
// pool / collide on prefix. @fastify/http-proxy encapsulates each register
// call in its own scope, which keeps the proxies isolated.
await app.register(httpProxy, {
  upstream: AUTH_URL,
  prefix: "/api/auth",
  rewritePrefix: "",
  http2: false,
});

await app.register(httpProxy, {
  upstream: PRODUCTS_URL,
  prefix: "/api/products",
  rewritePrefix: "/products",
  http2: false,
});

await app.register(httpProxy, {
  upstream: ORDERS_URL,
  prefix: "/api/cart",
  rewritePrefix: "/cart",
  http2: false,
});

await app.register(httpProxy, {
  upstream: ORDERS_URL,
  prefix: "/api/orders",
  rewritePrefix: "/orders",
  http2: false,
});

await app.register(httpProxy, {
  upstream: ORDERS_URL,
  prefix: "/api/checkout",
  rewritePrefix: "/checkout",
  http2: false,
});

const port = Number(process.env.PORT) || 3000;

closeWithGrace({ delay: 500 }, async ({ signal, err }) => {
  if (err) app.log.error({ err }, "shutting down due to error");
  else app.log.info({ signal }, "shutting down gracefully");
  await app.close();
});

try {
  await app.listen({ port, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
