import { Hono } from "hono";
import { requireAdmin } from "../../auth/requireAdmin.ts";
import { accountRoutes } from "./account.ts";
import { adminAlertRoutes } from "./alerts.ts";
import { adminCustomerRoutes } from "./customers.ts";
import { adminOrderRoutes } from "./orders.ts";
import { pictureRoutes } from "./pictures.ts";
import { adminPriceRoutes } from "./prices.ts";
import { adminPrintAreaRoutes } from "./printAreas.ts";
import { adminSalesRoutes } from "./sales.ts";
import { adminShirtRoutes } from "./shirts.ts";
import { adminShopRoutes } from "./shop.ts";
import { signInRoutes } from "./signIn.ts";

// Everything below requireAdmin needs a signed-in admin.
// Add new admin routes at the end, never above it.
export const adminRoutes = new Hono()
  .route("/sign-in", signInRoutes)
  .use(requireAdmin)
  .route("/account", accountRoutes)
  .route("/shirts", adminShirtRoutes)
  .route("/pictures", pictureRoutes)
  .route("/print-areas", adminPrintAreaRoutes)
  .route("/orders", adminOrderRoutes)
  .route("/customers", adminCustomerRoutes)
  .route("/prices", adminPriceRoutes)
  .route("/sales", adminSalesRoutes)
  .route("/alerts", adminAlertRoutes)
  .route("/shop", adminShopRoutes);
