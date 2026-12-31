import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { printAreas } from "../../db/schema.ts";
import { checkPrintAreas } from "./checkPrintAreas.ts";

export const adminPrintAreaRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(printAreas);
    return c.json(rows, 200);
  })
  // Replaces the whole list, so a size that is left out becomes empty again.
  .put("/", checkPrintAreas, async (c) => {
    const areas = c.req.valid("json");
    await db.transaction(async (tx) => {
      await tx.delete(printAreas);
      if (areas.length > 0) await tx.insert(printAreas).values(areas);
    });
    return c.json(areas, 200);
  });
