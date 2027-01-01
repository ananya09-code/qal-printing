import { Hono } from "hono";
import { logger } from "hono/logger";
import { accountRoutes } from "./routes/account/index.ts";
import { adminRoutes } from "./routes/admin/index.ts";
import { orderRoutes } from "./routes/orders/index.ts";
import { priceRoutes } from "./routes/prices.ts";
import { printAreaRoutes } from "./routes/printAreas.ts";
import { shirtPhotoRoutes } from "./routes/shirtPhotos.ts";
import { shirtRoutes } from "./routes/shirts.ts";
import { shopRoutes } from "./routes/shop.ts";

export const app = new Hono();

app.use(logger());

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Something went wrong" }, 500);
});

// Keep the routes chained: that is how their types reach the React app.
const routes = app
  .get("/api/health", (c) => c.json({ ok: true }, 200))
  .route("/api/shirts", shirtRoutes)
  .route("/api/shirt-photos", shirtPhotoRoutes)
  .route("/api/print-areas", printAreaRoutes)
  .route("/api/prices", priceRoutes)
  .route("/api/shop", shopRoutes)
  .route("/api/orders", orderRoutes)
  .route("/api/account", accountRoutes)
  .route("/api/admin", adminRoutes);

export type AppType = typeof routes;

// Vercel runs the app from this export. Locally, index.ts starts it.
export default app;
