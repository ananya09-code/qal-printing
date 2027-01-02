import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { useShop, useShopTexts } from "../../lib/shop";
import { buttonStyles } from "../buttonStyles";
import { PhoneLink } from "../PhoneLink";
import { hasSizeChart, SizeTable } from "./SizeTable";
import { HowToMeasure } from "./WhichSize";

export function SizeGuidePage() {
  const shop = useShop();
  const { modelNote } = useShopTexts();
  const t = useT();

  return (
    <main className="page-width pt-7 pb-16 lg:pt-10">
      <div className="max-w-140 space-y-6">
        <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[64px]">
          {t("Size guide")}
        </h1>
        {shop && hasSizeChart(shop) && (
          <>
            <SizeTable chart={shop.sizeChart} />
            <HowToMeasure />
          </>
        )}
        {shop && !hasSizeChart(shop) && (
          <div className="text-lg">
            <p>{t("Not sure about your size? Ask us before you order.")}</p>
            {shop.phone && <PhoneLink phone={shop.phone} />}
          </div>
        )}
        {modelNote && <p className="font-semibold">{modelNote}</p>}
        <Link to="/shirts" className={`${buttonStyles.gold} min-h-12.5 px-5.5`}>
          {t("Go to the shop")}
        </Link>
      </div>
    </main>
  );
}
