import { Type } from "lucide-react";
import { useState } from "react";
import { buttonStyles } from "../../buttonStyles";
import { type Design, maxPicturesOnSide } from "../useDesign";
import { wordColors } from "./makeWords";
import { WordsForm } from "./WordsForm";

// Adds words to the side that is showing.
export function AddWords({ design }: { design: Design }) {
  const [isOpen, setIsOpen] = useState(false);
  const { side, prints, color } = design.look;
  const count = prints[side].length;
  if (count >= maxPicturesOnSide) return null;

  if (isOpen) {
    return (
      <WordsForm
        start={{
          text: "",
          font: "Bold",
          color: color === "black" ? wordColors.White! : wordColors.Black!,
        }}
        buttonText="Put it on the shirt"
        onDone={(picture, words) => {
          design.addPicture(picture, words);
          setIsOpen(false);
        }}
        onClose={() => setIsOpen(false)}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setIsOpen(true)}
      className={`${count > 0 ? buttonStyles.outline : buttonStyles.gold} min-h-12.5 w-full gap-2.5 px-4`}
    >
      <Type size={22} aria-hidden="true" />
      {count > 0 ? "Add more words" : `Add words to the ${side}`}
    </button>
  );
}
