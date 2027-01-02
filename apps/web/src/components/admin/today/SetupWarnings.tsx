import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { adminPrintAreasQuery } from "../../../lib/adminPrintAreas";
import { adminShopQuery } from "../../../lib/adminShop";
import { allSizes } from "../../../lib/adminShirts";
import { useT } from "../../../lib/language";

const linkStyle =
  "inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4";

// What the owner still has to fill in before the shop works well
export function SetupWarnings() {
  const t = useT();
  const { data: areas } = useQuery(adminPrintAreasQuery);
  const { data: shop } = useQuery(adminShopQuery);

  const missingSizes = areas
    ? allSizes.filter((size) => !areas.some((area) => area.shirtSize === size))
    : [];
  const missingFacts = shop
    ? [
        !shop.phone && "your phone number",
        !shop.readyDays && "how many days an order takes",
        Object.keys(shop.sizeChart).length === 0 && "the sizes of your shirts",
        !shop.exchangeRule && "if they can exchange a shirt",
      ].filter((fact) => fact !== false)
    : [];
  const hasNoDelivery = shop?.deliveryPrices.length === 0;
  if (!missingSizes.length && !missingFacts.length && !hasNoDelivery) {
    return null;
  }

  return (
    <section className="space-y-2 rounded-md bg-charcoal p-4 md:px-6">
      <h2 className="text-xl font-extrabold">
        {t("Still missing in your shop")}
      </h2>
      {missingSizes.length > 0 && (
        <p>
          <span className="font-semibold text-error">
            {t("Customers can't order their own design in {sizes}.", {
              sizes: missingSizes.join(`${t(",")} `),
            })}
          </span>{" "}
          <Link to="/admin/sizes" className={linkStyle}>
            {t("Fill in the print sizes")}
          </Link>
        </p>
      )}
      {missingFacts.length > 0 && (
        <p>
          {t("Customers don't see {facts}.", {
            facts: missingFacts.map((fact) => t(fact)).join(t(",") + " "),
          })}{" "}
          <Link to="/admin/settings" className={linkStyle}>
            {t("Fill in the settings")}
          </Link>
        </p>
      )}
      {hasNoDelivery && (
        <p>
          {t("Customers don't see what delivery costs.")}{" "}
          <Link to="/admin/prices" className={linkStyle}>
            {t("Fill in the delivery prices")}
          </Link>
        </p>
      )}
    </section>
  );
}
