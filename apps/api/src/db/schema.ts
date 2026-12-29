import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

export const shirts = pgTable("shirts", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull(),
  // Whole Ethiopian birr
  priceEtb: integer("price_etb").notNull(),
  colors: text().array().notNull(),
  sizes: text().array().notNull(),
});
