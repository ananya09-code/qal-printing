import type { Shirt } from "../../../lib/shirts";

type StoryText = {
  shirtSlug: string;
  line: string;
  amharicWord: string;
  // What comes after the word in the sentence about it
  meaning: string;
};

export type Story = StoryText & { shirt: Shirt };

// The slug is the end of the shirt's web address. It never changes.
const storyTexts: StoryText[] = [
  {
    shirtSlug: "lion-of-judah",
    line: "For the city that raised you.",
    amharicWord: "አንበሳ",
    meaning: "means lion.",
  },
  {
    shirtSlug: "unseen",
    line: "For everything you never said.",
    amharicWord: "ዝምታ",
    meaning: "means silence.",
  },
  {
    shirtSlug: "gigi",
    line: "For the voice you grew up with.",
    amharicWord: "ድምፅ",
    meaning: "means voice.",
  },
  {
    shirtSlug: "addis-ababa",
    line: "For whoever asks where you are from.",
    amharicWord: "ከተማ",
    meaning: "means city.",
  },
  {
    shirtSlug: "psychodrama",
    line: "For the thought that keeps you up.",
    amharicWord: "እሳት",
    meaning: "means fire.",
  },
  {
    shirtSlug: "pray-for-cars",
    line: "For the long drive home.",
    amharicWord: "መንገድ",
    meaning: "means road.",
  },
];

// Leaves out the stories of shirts that the owner has hidden.
export const findStories = (shirts: Shirt[]): Story[] =>
  storyTexts.flatMap((text) => {
    const shirt = shirts.find((shirt) => shirt.slug === text.shirtSlug);
    return shirt ? [{ ...text, shirt }] : [];
  });
