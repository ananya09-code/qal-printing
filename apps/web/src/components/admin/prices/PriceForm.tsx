import type { UseMutationResult } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";
import { buttonStyles } from "../../buttonStyles";

type PriceFormProps = {
  title: string;
  children: ReactNode;
  buttonText: string;
  save: UseMutationResult<void, Error, void>;
  onSubmit: () => void;
};

// One group of prices with its own save button
export function PriceForm(props: PriceFormProps) {
  const { title, children, buttonText, save, onSubmit } = props;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border-t border-line pt-6"
    >
      <h2 className="text-2xl font-black font-stretch-expanded">{title}</h2>
      {children}
      {save.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {save.error.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={save.isPending}
          className={`${buttonStyles.gold} min-h-12.5 px-6`}
        >
          {save.isPending ? "Saving…" : buttonText}
        </button>
        <p role="status" className="font-semibold">
          {save.isSuccess && "Price saved."}
        </p>
      </div>
    </form>
  );
}
