import { useState } from "react";
import { buttonStyles } from "../buttonStyles";

export function PayTo({ name, number }: { name: string; number: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number);
      setIsCopied(true);
    } catch {
      // The browser said no. The number is still there to read.
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-charcoal p-4">
      <div className="wrap-anywhere">
        <p className="text-sm text-muted">Telebirr number</p>
        <p className="text-2xl font-extrabold">{number}</p>
        <p className="capitalize">{name}</p>
      </div>
      <button
        type="button"
        onClick={copyNumber}
        className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
      >
        <span aria-live="polite">{isCopied ? "Copied" : "Copy number"}</span>
      </button>
    </div>
  );
}
