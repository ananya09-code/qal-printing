import { shopContact } from "../../lib/shopContact";
import { PhoneLink } from "../PhoneLink";
import { InfoLinks } from "./InfoLinks";
import { Logo } from "./Logo";

const linkStyle = "flex min-h-10 items-center hover:underline";

// Size guide and Offers do not exist yet.
// When you make each page, change its link to <Link to="...">.
export function Footer() {
  const { phone, instagramUrl, tiktokUrl } = shopContact;

  return (
    <footer className="relative border-t border-line bg-black pt-11 pb-8">
      <div className="page-width grid gap-5 md:grid-cols-4 md:gap-7">
        <div className="space-y-3">
          <Logo height="h-8.5" />
          <p className="text-sm text-pretty">
            Custom oversized shirts, printed in Addis Ababa.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-5 md:col-span-2"
        >
          <div>
            <InfoLinks className={linkStyle} />
          </div>
          <div>
            <a href="/size-guide" className={linkStyle}>
              Size guide
            </a>
            <a href="/offers" className={linkStyle}>
              Offers
            </a>
          </div>
        </nav>

        <div className="text-sm">
          {phone && <PhoneLink phone={phone} />}
          {instagramUrl && (
            <a href={instagramUrl} className={linkStyle}>
              Instagram
            </a>
          )}
          {tiktokUrl && (
            <a href={tiktokUrl} className={linkStyle}>
              TikTok
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
