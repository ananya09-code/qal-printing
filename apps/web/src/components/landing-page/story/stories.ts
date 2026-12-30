import { type Print, prints } from "../../../lib/prints";

export type Story = {
  print: Print;
  line: string;
  amharicWord: string;
  meaning: string;
};

export const stories: Story[] = [
  {
    print: prints.lion,
    line: "For the city that raised you.",
    amharicWord: "አንበሳ",
    meaning: "lion",
  },
  {
    print: prints.unseen,
    line: "For everything you never said.",
    amharicWord: "ዝምታ",
    meaning: "silence",
  },
  {
    print: prints.gigi,
    line: "For the voice you grew up with.",
    amharicWord: "ድምፅ",
    meaning: "voice",
  },
  {
    print: prints.addisAbaba,
    line: "For whoever asks where you are from.",
    amharicWord: "ከተማ",
    meaning: "city",
  },
  {
    print: prints.psycho,
    line: "For the thought that keeps you up.",
    amharicWord: "እሳት",
    meaning: "fire",
  },
  {
    print: prints.pray,
    line: "For the long drive home.",
    amharicWord: "መንገድ",
    meaning: "road",
  },
];
