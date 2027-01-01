import { useT } from "../../lib/language";
import { phoneLink, useShop } from "../../lib/shop";

// Old orders belong to the phone number, so only the owner can change it.
export function PhoneHelp() {
  const phone = useShop()?.phone;
  const t = useT();
  if (!phone) return null;

  return (
    <p>
      {t("To change your number, call us:")}{" "}
      <a
        href={phoneLink(phone)}
        className="font-bold whitespace-nowrap underline hover:text-gold"
      >
        {phone}
      </a>
    </p>
  );
}
