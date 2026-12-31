-- Edited by hand: it adds today's prices, and is safe to run twice.
CREATE TABLE IF NOT EXISTS "prices" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"design_price_etb" integer NOT NULL,
	"second_side_etb" integer NOT NULL,
	CONSTRAINT "prices_has_one_row" CHECK ("prices"."id" = 1),
	CONSTRAINT "design_price_is_positive" CHECK ("prices"."design_price_etb" > 0),
	CONSTRAINT "second_side_is_not_negative" CHECK ("prices"."second_side_etb" >= 0)
);
--> statement-breakpoint
INSERT INTO "prices" ("design_price_etb", "second_side_etb") VALUES (1200, 0) ON CONFLICT DO NOTHING;
