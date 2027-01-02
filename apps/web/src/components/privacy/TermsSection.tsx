import { useT } from "../../lib/language";
import { useShopTexts } from "../../lib/shop";
import { Half, Part } from "./TextParts";

// The rules for exchange, bad prints and money back are the owner's own words,
// from /admin/settings. One that is empty is left out.
export function TermsSection() {
  const t = useT();
  const { exchangeRule, badPrintRule, refundRule } = useShopTexts();
  const rules = [
    ["If the size is wrong", exchangeRule],
    ["If the print is bad", badPrintRule],
    ["Money back", refundRule],
  ] as const;

  return (
    <Half id="terms" title="Terms">
      <Part title="Your order">
        <p>
          {t(
            "After you send your order, we call you to confirm it. We print only after that. We deliver in Addis Ababa.",
          )}
        </p>
      </Part>

      <Part title="Price and payment">
        <p>
          {t(
            "You pay the shirt prices you saw when you sent the order, even if we change our prices later.",
          )}
        </p>
        <p>
          {t(
            "You pay for the shirts with Telebirr, and send us the transaction number. A screenshot alone does not mean that the order is paid. We look for the money first.",
          )}
        </p>
        <p>
          {t(
            "You pay for delivery when your order arrives. If the site shows no delivery price for your place, we tell you the price when we call, before we print.",
          )}
        </p>
      </Part>

      <Part title="Your own pictures and words">
        <p>
          {t(
            "Only use pictures and words that you are allowed to use. If a picture belongs to someone else, ask them first.",
          )}
        </p>
      </Part>

      {rules.map(
        ([title, rule]) =>
          rule && (
            <Part key={title} title={title}>
              <p className="whitespace-pre-line">{rule}</p>
            </Part>
          ),
      )}

      <Part title="Your account">
        <p>
          {t(
            "Don't tell anyone your password. If you forget it, call us and we give you a new one.",
          )}
        </p>
      </Part>
    </Half>
  );
}
