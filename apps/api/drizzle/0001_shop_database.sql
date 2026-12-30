CREATE TYPE "public"."order_status" AS ENUM('placed', 'confirmed', 'printing', 'ready', 'on_the_way', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."shirt_side" AS ENUM('front', 'back');--> statement-breakpoint
CREATE TABLE "admins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "order_item_prints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_item_id" uuid NOT NULL,
	"picture_id" uuid NOT NULL,
	"side" "shirt_side" NOT NULL,
	"center_x_percent" real NOT NULL,
	"center_y_percent" real NOT NULL,
	"width_percent" real NOT NULL,
	"rotation_degrees" real DEFAULT 0 NOT NULL,
	"layer" integer DEFAULT 0 NOT NULL,
	"area_width_cm" real NOT NULL,
	"area_height_cm" real NOT NULL,
	CONSTRAINT "order_item_prints_order_item_id_side_layer_unique" UNIQUE("order_item_id","side","layer")
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"shirt_id" uuid,
	"shirt_name" text NOT NULL,
	"color" text NOT NULL,
	"size" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_etb" integer NOT NULL,
	"preview_id" uuid NOT NULL,
	CONSTRAINT "quantity_is_positive" CHECK ("order_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" integer GENERATED ALWAYS AS IDENTITY (sequence name "orders_order_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"status" "order_status" DEFAULT 'placed' NOT NULL,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"sub_city" text NOT NULL,
	"landmark" text NOT NULL,
	"note" text,
	"delivery_fee_etb" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "pictures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"file_key" text NOT NULL,
	"file_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"width_px" integer NOT NULL,
	"height_px" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pictures_file_key_unique" UNIQUE("file_key")
);
--> statement-breakpoint
CREATE TABLE "print_areas" (
	"side" "shirt_side" NOT NULL,
	"shirt_size" text NOT NULL,
	"width_cm" real NOT NULL,
	"height_cm" real NOT NULL,
	CONSTRAINT "print_areas_side_shirt_size_pk" PRIMARY KEY("side","shirt_size")
);
--> statement-breakpoint
CREATE TABLE "shirt_prints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shirt_id" uuid NOT NULL,
	"picture_id" uuid NOT NULL,
	"side" "shirt_side" NOT NULL,
	"center_x_percent" real NOT NULL,
	"center_y_percent" real NOT NULL,
	"width_percent" real NOT NULL,
	"rotation_degrees" real DEFAULT 0 NOT NULL,
	"layer" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "shirt_prints_shirt_id_side_layer_unique" UNIQUE("shirt_id","side","layer")
);
--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "photo_id" uuid;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "is_visible" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "is_in_stock" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "shirts" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "order_item_prints" ADD CONSTRAINT "order_item_prints_order_item_id_order_items_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item_prints" ADD CONSTRAINT "order_item_prints_picture_id_pictures_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_shirt_id_shirts_id_fk" FOREIGN KEY ("shirt_id") REFERENCES "public"."shirts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_preview_id_pictures_id_fk" FOREIGN KEY ("preview_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shirt_prints" ADD CONSTRAINT "shirt_prints_shirt_id_shirts_id_fk" FOREIGN KEY ("shirt_id") REFERENCES "public"."shirts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shirt_prints" ADD CONSTRAINT "shirt_prints_picture_id_pictures_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shirts" ADD CONSTRAINT "shirts_photo_id_pictures_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."pictures"("id") ON DELETE no action ON UPDATE no action;