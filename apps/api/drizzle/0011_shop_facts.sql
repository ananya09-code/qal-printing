-- Edited by hand at the end: it adds the empty shop facts and numbers the shirts.
CREATE TABLE "delivery_prices" (
	"sub_city" text PRIMARY KEY NOT NULL,
	"price_etb" integer NOT NULL,
	CONSTRAINT "delivery_price_is_not_negative" CHECK ("delivery_prices"."price_etb" >= 0)
);
--> statement-breakpoint
CREATE TABLE "shop_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"phone" text,
	"opening_hours" text,
	"telegram_url" text,
	"instagram_url" text,
	"tiktok_url" text,
	"ready_days" integer,
	"model_note" text,
	"exchange_rule" text,
	"bad_print_rule" text,
	"refund_rule" text,
	"size_chart" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"step_photos" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "shop_settings_has_one_row" CHECK ("shop_settings"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "missed_calls" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "last_called_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "printing_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ready_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivered_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "back_photo_id" uuid;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "close_photo_id" uuid;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "worn_photo_id" uuid;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "category" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "sold_out_sizes" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD CONSTRAINT "shirts_back_photo_id_pictures_id_fk" FOREIGN KEY ("back_photo_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shirts" ADD CONSTRAINT "shirts_close_photo_id_pictures_id_fk" FOREIGN KEY ("close_photo_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shirts" ADD CONSTRAINT "shirts_worn_photo_id_pictures_id_fk" FOREIGN KEY ("worn_photo_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
INSERT INTO "shop_settings" ("id") VALUES (1) ON CONFLICT DO NOTHING;--> statement-breakpoint
-- Keeps the shop in the order it has now.
UPDATE "shirts" SET "sort_order" = "numbered"."place" FROM (SELECT "id", row_number() OVER (ORDER BY "created_at") AS "place" FROM "shirts") AS "numbered" WHERE "numbered"."id" = "shirts"."id";