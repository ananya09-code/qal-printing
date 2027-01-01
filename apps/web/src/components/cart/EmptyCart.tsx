import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { buttonStyles } from "../buttonStyles";
import { EmptyHanger } from "../EmptyHanger";
import { UndoRemove } from "./UndoRemove";

const buttonSize = "min-h-12.5 px-5.5";

export function EmptyCart() {
  const t = useT();

  return (
    <main className="page-width space-y-5 py-16 md:py-24">
      <EmptyHanger />
      <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[64px]">
        {t("Your cart is empty")}
      </h1>
      <p className="max-w-140 text-lg">
        {t("Pick a shirt from the shop, or put your own picture on one.")}
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/shirts" className={`${buttonStyles.gold} ${buttonSize}`}>
          {t("Go to the shop")}
        </Link>
        <Link to="/create" className={`${buttonStyles.outline} ${buttonSize}`}>
          {t("Make your own shirt")}
        </Link>
      </div>
      <UndoRemove />
    </main>
  );
}
