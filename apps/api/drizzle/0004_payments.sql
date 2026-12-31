CREATE TABLE "payments" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"receipt_no" text NOT NULL,
	"is_confirmed" boolean NOT NULL,
	"problem" text,
	"paid_etb" double precision,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "payment_checks" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "payments_confirmed_receipt" ON "payments" USING btree ("receipt_no") WHERE "payments"."is_confirmed";