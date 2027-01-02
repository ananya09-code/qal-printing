import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import type { Words } from "../../../lib/savedDesigns";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { TextAreaField } from "../../TextField";
import type { Picture } from "../readPicture";
import { makeWords, maxWordLetters, wordColors, wordFonts } from "./makeWords";
import { useT, useErrorText } from "../../../lib/language";

type WordsFormProps = {
  start: Words;
  buttonText: string;
  onDone: (picture: Picture, words: Words) => void;
  onClose: () => void;
};

// Type words, and pick the letters and the color
export function WordsForm(props: WordsFormProps) {
  const errorText = useErrorText();
  const t = useT();
  const { start, buttonText, onDone, onClose } = props;
  const [words, setWords] = useState(start);
  const change = (changes: Partial<Words>) =>
    setWords({ ...words, ...changes });

  const draw = useMutation({
    // It works without internet.
    networkMode: "always",
    mutationFn: makeWords,
    onSuccess: (picture) => onDone(picture, words),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    draw.mutate(words);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-md bg-charcoal p-4"
    >
      <TextAreaField
        label={t("Your words, in Amharic or English")}
        placeholder="ቃል"
        rows={2}
        maxLength={maxWordLetters}
        required
        value={words.text}
        onChange={(event) => change({ text: event.target.value })}
      />

      <fieldset>
        <legend className="pb-1.5 text-[15px] font-semibold">
          {t("Letters")}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(wordFonts).map(([name, { weight, family }]) => (
            <button
              key={name}
              type="button"
              aria-label={t(name)}
              aria-pressed={name === words.font}
              onClick={() => change({ font: name })}
              style={{ fontFamily: family, fontWeight: weight }}
              className="h-13 truncate rounded-md border-[1.5px] border-field px-2 text-xl aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
            >
              {words.text.trim().split("\n")[0] || t(name)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="pb-1.5 text-[15px] font-semibold">
          {t("Color")}
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(wordColors).map(([name, color]) => (
            <button
              key={name}
              type="button"
              aria-label={t(name)}
              aria-pressed={color === words.color}
              onClick={() => change({ color })}
              style={{ backgroundColor: color }}
              className="size-11 rounded-full border-2 border-field aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-gold"
            />
          ))}
        </div>
      </fieldset>

      {draw.isError && <ErrorText>{errorText(draw.error)}</ErrorText>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={draw.isPending}
          className={`${buttonStyles.gold} min-h-12 flex-1 px-4`}
        >
          {buttonText}
        </button>
        <button
          type="button"
          onClick={onClose}
          className={`${buttonStyles.outline} min-h-12 px-4`}
        >
          {t("Cancel")}
        </button>
      </div>
    </form>
  );
}
