import { readDraft, type SavedDesign, saveDraft } from "../../lib/savedDesigns";
import type { DesignState } from "./designHistory";
import { packDraft, unpackDesign } from "./finishDesign";
import { emptyDesign, maxPicturesOnSide, startPlacement } from "./useDesign";
import { makeWords, maxWordLetters, wordColors } from "./words/makeWords";

// What the page starts with: the changes that are not in the cart yet, or else
// the design from the cart, or an empty shirt.
export async function openDesign(
  saved: SavedDesign | null,
  word: string | undefined,
): Promise<DesignState> {
  const draft = await readDraft(saved?.id);
  const start = draft ?? saved;
  // A draft that can't be opened must never lock the customer out of the page.
  const design = start
    ? await unpackDesign(start).catch((error) => {
        if (!draft) throw error;
        console.error(error);
        return saved ? unpackDesign(saved) : emptyDesign;
      })
    : emptyDesign;
  if (!word) return design;
  const withWord = await addWord(design, word.slice(0, maxWordLetters));
  await saveDraft(packDraft(withWord), saved?.id).catch(console.error);
  return withWord;
}

// The word from the landing page
async function addWord(design: DesignState, text: string) {
  const { front } = design.prints;
  const isThere = front.some((print) => print.words?.text === text);
  if (isThere || front.length >= maxPicturesOnSide || !text.trim()) {
    return design;
  }

  const color = design.color === "black" ? wordColors.White : wordColors.Black;
  const words = { text, font: "Bold", color: color! };
  const print = {
    id: crypto.randomUUID(),
    picture: await makeWords(words),
    words,
    cutOut: null,
    placement: startPlacement,
  };
  return { ...design, prints: { ...design.prints, front: [...front, print] } };
}
