import type { db } from "../../db/client.ts";
import { orderItemPrints, orderItems, pictures } from "../../db/schema.ts";
import type { SentDesign, SentPicture } from "./checkDesign.ts";
import type { PictureFiles } from "./readPictures.ts";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// The shirt that customers put their own pictures on
export const customShirt = { shirtName: "Your own design", unitPriceEtb: 1200 };

// Adds the customer's own designs to an order, with every picture on them.
export async function saveDesigns(
  tx: Transaction,
  orderId: string,
  designs: SentDesign[],
  files: PictureFiles,
) {
  const saved = await tx.insert(pictures).values(files).returning();
  const idOf = ({ fileKey }: SentPicture) => {
    const picture = saved.find((row) => row.fileKey === fileKey);
    if (!picture) throw new Error("A picture was not saved");
    return picture.id;
  };

  for (const { color, size, quantity, preview, prints } of designs) {
    const [item] = await tx
      .insert(orderItems)
      .values({
        ...customShirt,
        orderId,
        color,
        size,
        quantity,
        previewId: idOf(preview),
      })
      .returning();
    if (!item) throw new Error("The shirt was not saved");

    await tx.insert(orderItemPrints).values(
      prints.map(({ picture, original, ...placement }) => ({
        ...placement,
        orderItemId: item.id,
        pictureId: idOf(picture),
        originalId: original && idOf(original),
      })),
    );
  }
}
