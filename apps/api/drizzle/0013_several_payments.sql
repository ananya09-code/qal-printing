CREATE TABLE "order_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"receipt_no" text NOT NULL,
	"is_confirmed" boolean NOT NULL,
	"is_counted" boolean DEFAULT false NOT NULL,
	"is_refused" boolean DEFAULT false NOT NULL,
	"problem" text,
	"paid_etb" double precision,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_payments_order_id_receipt_no_unique" UNIQUE("order_id","receipt_no")
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "paid_etb" double precision;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "order_payments_confirmed_receipt" ON "order_payments" USING btree ("receipt_no") WHERE "order_payments"."is_confirmed";--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Written by hand from here. The old table stays as it is, because the old site
-- uses it until the new one is live.
INSERT INTO "order_payments" ("order_id", "receipt_no", "is_confirmed", "is_counted", "is_refused", "problem", "paid_etb", "created_at")
SELECT p."order_id", p."receipt_no", p."is_confirmed", o."is_paid" AND NOT p."is_confirmed" AND NOT p."is_refused", p."is_refused", p."problem", p."paid_etb", p."created_at"
FROM "payments" p JOIN "orders" o ON o."id" = p."order_id";--> statement-breakpoint
-- Since customers sign up, only a signed-in customer can order. So an order from
-- after they signed up, with their phone number, came from their account.
UPDATE "orders" o SET "customer_id" = c."id"
FROM "customers" c
WHERE c."phone" = o."phone" AND c."password_hash" IS NOT NULL AND o."created_at" >= c."age_asked_at";
