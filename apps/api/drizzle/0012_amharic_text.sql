ALTER TABLE "shirts" ADD COLUMN "name_am" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "description_am" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "category_am" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "opening_hours_am" text;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "model_note_am" text;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "exchange_rule_am" text;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "bad_print_rule_am" text;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "refund_rule_am" text;