import { type Print, prints } from "../../../lib/prints";

export type ShopPrint = {
  print: Print;
  shirtColor: "black" | "white";
  isLarge?: boolean;
};

// The order here is the order on the page.
export const shopPrints: ShopPrint[] = [
  { print: prints.lion, shirtColor: "black", isLarge: true },
  { print: prints.her, shirtColor: "white" },
  { print: prints.gigi, shirtColor: "black" },
  { print: prints.lauryn, shirtColor: "white" },
  { print: prints.addisAbaba, shirtColor: "black" },
  { print: prints.pink, shirtColor: "white" },
  { print: prints.unseen, shirtColor: "white", isLarge: true },
  { print: prints.psycho, shirtColor: "black" },
  { print: prints.jordan, shirtColor: "white" },
  { print: prints.humble, shirtColor: "black" },
  { print: prints.west, shirtColor: "black" },
  { print: prints.kanye, shirtColor: "white" },
  { print: prints.pray, shirtColor: "black" },
  { print: prints.vi, shirtColor: "black" },
  { print: prints.xo, shirtColor: "black" },
];
