import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";

// Under a form. The page opens in a new tab, so nothing they typed is lost.
export function TermsNote({ text }: { text: string }) {
  const t = useT();
  return (
    <p className="text-sm text-muted">
      {t(text)}{" "}
      <Link
        to="/privacy-and-terms"
        target="_blank"
        className="inline-flex min-h-11 items-center font-bold text-paper underline hover:text-gold"
      >
        {t("Read our privacy and terms")}
      </Link>
    </p>
  );
}
