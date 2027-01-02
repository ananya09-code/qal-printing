import { useT } from "../../lib/language";
import { useShop, useShopTexts } from "../../lib/shop";
import { PhoneLink } from "../PhoneLink";

export function ContactCard() {
  const shop = useShop();
  const { openingHours } = useShopTexts();
  const t = useT();
  if (!shop) return null;
  if (!shop.phone && !openingHours && !shop.telegramUrl) return null;

  return (
    <aside className="always-dark space-y-3 bg-gold px-6 py-6.5 text-ink">
      <h3 className="text-[28px] leading-tight font-black font-stretch-expanded tracking-[-0.03em] uppercase">
        {t("Talk to us")}
      </h3>
      {shop.phone && (
        <div className="text-xl font-bold">
          <PhoneLink phone={shop.phone} />
        </div>
      )}
      {shop.telegramUrl && (
        <a
          href={shop.telegramUrl}
          className="flex min-h-11 items-center font-bold underline"
        >
          {t("Write to us on Telegram")}
        </a>
      )}
      {openingHours && <p>{openingHours}</p>}
    </aside>
  );
}
