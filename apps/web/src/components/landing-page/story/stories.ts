import type { Shirt } from "../../../lib/shirts";

type StoryText = {
  shirtSlug: string;
  line: string;
  amharicWord: string;
  meaning: string;
};

export type Story = StoryText & { shirt: Shirt };

// The slug is the end of the shirt's web address. It never changes.
const storyTexts: StoryText[] = [
  {
    shirtSlug: "lion-of-judah",
    line: "For the city that raised you.",
    amharicWord: "አንበሳ",
    meaning: "lion",
  },
  {
    shirtSlug: "unseen",
    line: "For everything you never said.",
    amharicWord: "ዝምታ",
    meaning: "silence",
  },
  {
    shirtSlug: "gigi",
    line: "For the voice you grew up with.",
    amharicWord: "ድምፅ",
    meaning: "voice",
  },
  {
    shirtSlug: "addis-ababa",
    line: "For whoever asks where you are from.",
    amharicWord: "ከተማ",
    meaning: "city",
  },
  {
    shirtSlug: "psychodrama",
    line: "For the thought that keeps you up.",
    amharicWord: "እሳት",
    meaning: "fire",
  },
  {
    shirtSlug: "pray-for-cars",
    line: "For the long drive home.",
    amharicWord: "መንገድ",
    meaning: "road",
  },
];

// Leaves out the stories of shirts that the owner has hidden.
export const findStories = (shirts: Shirt[]): Story[] =>
  storyTexts.flatMap((text) => {
    const shirt = shirts.find((shirt) => shirt.slug === text.shirtSlug);
    return shirt ? [{ ...text, shirt }] : [];
  });
