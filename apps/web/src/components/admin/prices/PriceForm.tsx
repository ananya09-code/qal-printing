import type { FormEvent, ReactNode } from "react";
import { buttonStyles } from "../../buttonStyles";
import { DoneText } from "../../DoneText";
import { ErrorText } from "../../ErrorText";
import { Spinner } from "../../Spinner";
import { useT, useErrorText } from "../../../lib/language";

type PriceFormProps = {
  title: string;
  children: ReactNode;
  buttonText: string;
  // The button is off until something is different.
  hasChanged: boolean;
  isSaving: boolean;
  error: Error | null;
  // What it says after saving, or null
  doneText: string | null;
  // Missing when there is nothing to take back
  onUndo?: () => void;
  onSubmit: () => void;
};

// One group of prices in its own box, with its own save button
export function PriceForm(props: PriceFormProps) {
  const errorText = useErrorText();
  const t = useT();
  const { title, children, buttonText, hasChanged, isSaving, error } = props;
  const { doneText, onUndo, onSubmit } = props;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-md border-[1.5px] border-line bg-charcoal/50 p-4 md:p-6"
    >
      <h2 className="text-2xl font-black font-stretch-expanded">{title}</h2>
      {children}
      {error && <ErrorText>{errorText(error)}</ErrorText>}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!hasChanged || isSaving}
          className={`${hasChanged ? buttonStyles.gold : buttonStyles.outline} min-h-12.5 px-6 disabled:opacity-45`}
        >
          {isSaving && <Spinner />}
          {isSaving ? t("Saving…") : buttonText}
        </button>
        <div role="status" className="flex items-center gap-4 font-semibold">
          {doneText && <DoneText key={doneText}>{doneText}</DoneText>}
          {doneText && onUndo && (
            <button
              type="button"
              disabled={isSaving}
              onClick={onUndo}
              className="min-h-11 font-bold underline decoration-2 underline-offset-4"
            >
              {t("Undo")}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
