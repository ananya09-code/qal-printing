import { useState } from "react";
import { useFormatPrice } from "../../lib/formatPrice";
import { useT } from "../../lib/language";
import { buttonStyles } from "../buttonStyles";

type PayToProps = { name: string; number: string; amountEtb: number };

// Everything the customer types in the Telebirr app, each with a copy button
export function PayTo({ name, number, amountEtb }: PayToProps) {
  const formatPrice = useFormatPrice();
  const t = useT();

  return (
    <div className="divide-y divide-line rounded-md bg-charcoal px-4">
      <CopyRow
        label={t("Telebirr number")}
        value={number}
        note={name}
        copied={number}
        button={t("Copy number")}
      />
      <CopyRow
        label={t("Send exactly")}
        value={formatPrice(amountEtb)}
        copied={String(amountEtb)}
        button={t("Copy amount")}
      />
    </div>
  );
}

type CopyRowProps = {
  label: string;
  value: string;
  note?: string;
  // What goes on the clipboard, which can be shorter than what they read
  copied: string;
  button: string;
};

function CopyRow({ label, value, note, copied, button }: CopyRowProps) {
  const [isCopied, setIsCopied] = useState(false);
  const t = useT();

  async function copy() {
    try {
      await navigator.clipboard.writeText(copied);
      setIsCopied(true);
    } catch {
      // The browser said no. The value is still there to read.
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div className="wrap-anywhere">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-extrabold">{value}</p>
        {note && <p className="capitalize">{note}</p>}
      </div>
      <button
        type="button"
        onClick={copy}
        className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
      >
        <span aria-live="polite">{isCopied ? t("Copied") : button}</span>
      </button>
    </div>
  );
}
