import { db, sql } from "./client.ts";
import { shirts } from "./schema.ts";

// Sample data. Replace the names and prices with Qal's real ones.
await db
  .insert(shirts)
  .values([
    {
      slug: "classic-tee",
      name: "Classic tee",
      description: "Sample product: regular fit cotton t-shirt.",
      priceEtb: 800,
      colors: ["black", "white"],
      sizes: ["S", "M", "L", "XL"],
    },
    {
      slug: "oversized-tee",
      name: "Oversized tee",
      description: "Sample product: loose street-style fit.",
      priceEtb: 1000,
      colors: ["black", "white"],
      sizes: ["M", "L", "XL"],
    },
  ])
  .onConflictDoNothing({ target: shirts.slug });

console.log("Sample shirts are in the database.");
await sql.end();
