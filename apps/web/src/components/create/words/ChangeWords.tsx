import { Type } from "lucide-react";
import { useState } from "react";
import { buttonStyles } from "../../buttonStyles";
import type { Print } from "../designHistory";
import type { Design } from "../useDesign";
import { WordsForm } from "./WordsForm";
import { useT } from "../../../lib/language";

// Changes the letters or color of words that are on the shirt already. They stay
// in the same place.
export function ChangeWords({
  design,
  print,
}: {
  design: Design;
  print: Print;
}) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  if (!print.words) return null;

  if (isOpen) {
    return (
      <WordsForm
        start={print.words}
        buttonText={t("Change it")}
        onDone={(picture, words) => {
          design.changePrint(design.look.side, print.id, { picture, words });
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
      className={`${buttonStyles.outline} min-h-11 w-full gap-2 px-4`}
    >
      <Type size={20} aria-hidden="true" />
      {t("Change the words")}
    </button>
  );
}
