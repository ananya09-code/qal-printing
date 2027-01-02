// The 15 prints from the shop page, in the same order.
// Each file is in apps/web/src/assets/shirts.
export const prints = [
  {
    name: "Lion of Judah",
    description:
      "The Lion of Judah monument in black and white, with a few lines about Addis Ababa.",
    color: "black",
    file: "lion.webp",
  },
  {
    name: "Her",
    description: "One portrait of Gigi, cut into squares under the word HER.",
    color: "white",
    file: "her.webp",
  },
  {
    name: "Gigi",
    description: "A smiling Gigi, with dark red butterflies flying to her name.",
    color: "black",
    file: "gigi.webp",
  },
  {
    name: "Lauryn",
    description: "A black and white portrait, with LAURYN curving around it.",
    color: "white",
    file: "lauryn.webp",
  },
  {
    name: "Addis Ababa",
    description: "The city's name in big white college letters.",
    color: "black",
    file: "addis-ababa.webp",
  },
  {
    name: "PinkPantheress",
    description: "A bold portrait with stars, all in one red.",
    color: "white",
    file: "pink.webp",
  },
  {
    name: "Unseen",
    description:
      "A wrapped head, red butterflies and the words: Covered, but never contained.",
    color: "white",
    file: "unseen.webp",
  },
  {
    name: "Psychodrama",
    description: "A figure in the dark, with blue fire for a head.",
    color: "black",
    file: "psycho.webp",
  },
  {
    name: "Jordan",
    description: "Michael Jordan in black and white on a red panel.",
    color: "white",
    file: "jordan.webp",
  },
  {
    name: "Be humble",
    description: "A face in black and white, with BE HUMBLE across the eyes.",
    color: "black",
    file: "humble.webp",
  },
  {
    name: "Kanye West",
    description: "His name in big letters, each filled with colorful album art.",
    color: "black",
    file: "west.webp",
  },
  {
    name: "Kanye",
    description: "Five faces and one walking figure, over his name in black.",
    color: "white",
    file: "kanye.webp",
  },
  {
    name: "Pray for cars",
    description: "We don't pray for love, we just pray for cars. In bright yellow.",
    color: "black",
    file: "pray.webp",
  },
  {
    name: "VI",
    description: "Two white letters with palm trees inside.",
    color: "black",
    file: "vi.webp",
  },
  {
    name: "XO",
    description: "XO and a small heart, in rough yellow brush strokes.",
    color: "black",
    file: "xo.webp",
  },
];

// Every photo is this size.
export const photoSize = { widthPx: "800", heightPx: "960" };

// The same for all 15. The price is only the first one. The owner changes it in
// the admin, and running the script again keeps the changes.
export const sharedDetails = {
  priceEtb: 1200,
  sizes: ["S", "M", "L", "XL", "XXL"],
  isInStock: true,
  isVisible: true,
  soldOutSizes: [],
  category: "",
  // The site knows the Amharic for these 15:
  // apps/web/src/lib/amharic/shirts.ts
  nameAm: "",
  descriptionAm: "",
  categoryAm: "",
  backPhotoId: null,
  closePhotoId: null,
  wornPhotoId: null,
};
