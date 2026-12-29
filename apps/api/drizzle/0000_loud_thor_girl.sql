CREATE TABLE "shirts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"price_etb" integer NOT NULL,
	"colors" text[] NOT NULL,
	"sizes" text[] NOT NULL,
	CONSTRAINT "shirts_slug_unique" UNIQUE("slug")
);
