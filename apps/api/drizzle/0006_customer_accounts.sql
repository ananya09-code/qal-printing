-- Edited by hand so it can run on a database that already has some of this. An
-- earlier version of this migration ran on previews, and there it also made
-- Drizzle skip 0005_print_originals. The last two steps add that one if missing.
DO $$ BEGIN
	CREATE TYPE "public"."age_group" AS ENUM('under_18', '18_to_24', '25_to_34', '35_to_44', '45_and_over');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone" text NOT NULL,
	"age_group" "age_group",
	"age_asked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "customer_sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "customer_sessions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sign_in_counts" (
	"address_hash" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "order_item_prints" ADD COLUMN IF NOT EXISTS "original_id" uuid;--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "order_item_prints" ADD CONSTRAINT "order_item_prints_original_id_pictures_id_fk" FOREIGN KEY ("original_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
