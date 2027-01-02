import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { useShop, useShopTexts } from "../../lib/shop";
import { PhoneLink } from "../PhoneLink";
import { hasSizeChart } from "../size-guide/SizeTable";
import { Logo } from "./Logo";

const linkStyle = "flex min-h-11 items-center hover:underline";

export function Footer() {
  const shop = useShop();
  const { openingHours } = useShopTexts();
  const t = useT();
  const socialLinks = [
    ["Telegram", shop?.telegramUrl],
    ["Instagram", shop?.instagramUrl],
    ["TikTok", shop?.tiktokUrl],
  ] as const;

  return (
    <footer className="relative border-t border-line bg-deep pt-11 pb-8">
      <div className="page-width grid gap-5 md:grid-cols-3 md:gap-7">
        <div className="space-y-3">
          <Logo height="h-8.5" />
          <p className="text-sm text-pretty">
            {t("Custom oversized shirts, printed in Addis Ababa.")}
          </p>
        </div>

        <nav aria-label={t("Footer")}>
          {/* The router doesn't scroll if this page is already open. */}
          <Link
            to="/about"
            className={linkStyle}
            onClick={() => window.scrollTo(0, 0)}
          >
            {t("About")}
          </Link>
          <Link to="/about" hash="help" className={linkStyle}>
            {t("Help")}
          </Link>
          {hasSizeChart(shop) && (
            <Link to="/size-guide" className={linkStyle}>
              {t("Size guide")}
            </Link>
          )}
          <Link
            to="/privacy-and-terms"
            className={linkStyle}
            onClick={() => window.scrollTo(0, 0)}
          >
            {t("Privacy and terms")}
          </Link>
        </nav>

        <div>
          {shop?.phone && <PhoneLink phone={shop.phone} />}
          {openingHours && (
            <p className="pb-2 text-sm text-muted">{openingHours}</p>
          )}
          {socialLinks.map(
            ([name, url]) =>
              url && (
                <a key={name} href={url} className={linkStyle}>
                  {t(name)}
                </a>
              ),
          )}
        </div>
      </div>
    </footer>
  );
}
