import { Link } from "@tanstack/react-router";
import type { AdminShirt } from "../../../../lib/adminShirts";
import { AdminHeading } from "../../AdminHeading";
import { DeleteShirtButton } from "../DeleteShirtButton";
import { ShirtForm } from "./ShirtForm";
import { useT } from "../../../../lib/language";

type ShirtFormPageProps = {
  // Without a shirt, this page adds a new one.
  shirt?: AdminShirt;
  // What the price box of a new shirt starts with
  startPriceEtb?: number;
};

export function ShirtFormPage({ shirt, startPriceEtb }: ShirtFormPageProps) {
  const t = useT();
  return (
    <>
      <div className="space-y-2.5">
        <Link
          to="/admin/shirts"
          className="inline-flex min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4"
        >
          {t("All shirts")}
        </Link>
        <AdminHeading>
          {shirt ? t("Edit shirt") : t("Add a shirt")}
        </AdminHeading>
      </div>
      <ShirtForm shirt={shirt} startPriceEtb={startPriceEtb} />
      {shirt && <DeleteShirtButton shirt={shirt} />}
    </>
  );
}
